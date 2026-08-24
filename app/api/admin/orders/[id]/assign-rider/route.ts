import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/require-auth";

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
    const { riderId } = await request.json();

    if (!riderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Rider is required",
        },
        { status: 400 }
      );
    }

    const rider = await prisma.user.findFirst({
      where: {
        id: riderId,
        role: "RIDER",
        isActive: true,
      },
    });

    if (!rider) {
      return NextResponse.json(
        {
          success: false,
          error: "Rider not found or inactive",
        },
        { status: 404 }
      );
    }

    const order = await prisma.order.findUnique({
      where: {
        id,
      },
      include: {
        delivery: true,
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

    if (order.status !== "READY") {
      return NextResponse.json(
        {
          success: false,
          error:
            "Only READY orders can be assigned to a rider",
        },
        { status: 400 }
      );
    }

    if (order.delivery) {
      return NextResponse.json(
        {
          success: false,
          error: "A rider has already been assigned",
        },
        { status: 400 }
      );
    }

    const delivery = await prisma.$transaction(
      async (tx) => {
        const newDelivery =
          await tx.delivery.create({
            data: {
              orderId: order.id,
              riderId: rider.id,
              status: "RIDER_ASSIGNED",
              assignedAt: new Date(),
            },
          });

        await tx.order.update({
          where: {
            id: order.id,
          },
          data: {
            status: "RIDER_ASSIGNED",
          },
        });

        return newDelivery;
      }
    );

    return NextResponse.json({
      success: true,
      message: "Rider assigned successfully",
      delivery,
      rider: {
        id: rider.id,
        name: rider.name,
        phone: rider.phone,
      },
    });
  } catch (error) {
    console.error(
      "Assign rider error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to assign rider",
      },
      { status: 500 }
    );
  }
}