import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/require-auth";

const allowedTransitions: Record<string, string[]> = {
  RIDER_ASSIGNED: ["RIDER_ACCEPTED"],
  RIDER_ACCEPTED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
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

    if (user.role !== "RIDER") {
      return NextResponse.json(
        {
          success: false,
          error: "Rider access required",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    const body = await request.json();

    const newStatus = body.status;
    const cashCollected = body.cashCollected;

    if (!newStatus) {
      return NextResponse.json(
        {
          success: false,
          error: "Status is required",
        },
        { status: 400 }
      );
    }

    const delivery =
      await prisma.delivery.findUnique({
        where: {
          id,
        },
        include: {
          order: true,
        },
      });

    if (!delivery) {
      return NextResponse.json(
        {
          success: false,
          error: "Delivery not found",
        },
        { status: 404 }
      );
    }

    // Make sure this delivery belongs
    // to the currently logged-in rider.
    if (delivery.riderId !== user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "This delivery is not assigned to you",
        },
        { status: 403 }
      );
    }

    const allowed =
      allowedTransitions[
        delivery.status
      ] ?? [];

    if (!allowed.includes(newStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot change delivery from ${delivery.status} to ${newStatus}`,
        },
        { status: 400 }
      );
    }

    const now = new Date();

    const deliveryData: {
      status: typeof delivery.status;
      acceptedAt?: Date;
      pickedUpAt?: Date;
      deliveredAt?: Date;
      cashCollected?: boolean;
    } = {
      status:
        newStatus as typeof delivery.status,
    };

    if (newStatus === "RIDER_ACCEPTED") {
      deliveryData.acceptedAt = now;
    }

    if (newStatus === "OUT_FOR_DELIVERY") {
      deliveryData.pickedUpAt = now;
    }

    if (newStatus === "DELIVERED") {
      deliveryData.deliveredAt = now;
      deliveryData.cashCollected =
        cashCollected === true;
    }

    const updatedDelivery =
      await prisma.delivery.update({
        where: {
          id,
        },
        data: deliveryData,
      });

    // Keep the main order status
    // synchronized with delivery status.
    await prisma.order.update({
      where: {
        id: delivery.orderId,
      },
      data: {
        status:
          newStatus as any,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Delivery updated successfully",
      delivery: updatedDelivery,
    });
  } catch (error) {
    console.error(
      "Update rider delivery error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update delivery",
      },
      { status: 500 }
    );
  }
}