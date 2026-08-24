import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/require-auth";

const allowedTransitions: Record<string, string[]> = {
  PLACED: ["ACCEPTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["RIDER_ASSIGNED"],
  RIDER_ASSIGNED: ["RIDER_ACCEPTED"],
  RIDER_ACCEPTED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const user = await requireAuth();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Authentication required",
        },
        { status: 401 }
      );
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          error: "Admin access required",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    const body = await request.json();

    const newStatus = body.status;

    if (!newStatus) {
      return NextResponse.json(
        {
          success: false,
          error: "Status is required",
        },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: {
        id,
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          error: "Order not found",
        },
        { status: 404 }
      );
    }

    const allowed =
      allowedTransitions[order.status] ?? [];

    if (!allowed.includes(newStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot change order from ${order.status} to ${newStatus}`,
        },
        { status: 400 }
      );
    }

    const now = new Date();

    const data: {
      status: typeof order.status;
      acceptedAt?: Date;
      preparedAt?: Date;
      pickedUpAt?: Date;
      deliveredAt?: Date;
    } = {
      status: newStatus as typeof order.status,
    };

    if (newStatus === "ACCEPTED") {
      data.acceptedAt = now;
    }

    if (newStatus === "PREPARING") {
      data.preparedAt = now;
    }

    if (newStatus === "OUT_FOR_DELIVERY") {
      data.pickedUpAt = now;
    }

    if (newStatus === "DELIVERED") {
      data.deliveredAt = now;
    }

    const updatedOrder =
      await prisma.order.update({
        where: {
          id,
        },
        data,
      });

    return NextResponse.json({
      success: true,
      message: "Order status updated",
      order: updatedOrder,
    });
  } catch (error) {
    console.error(
      "Update order status error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update order status",
      },
      { status: 500 }
    );
  }
}