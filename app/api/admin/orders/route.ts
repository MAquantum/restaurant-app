import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import { requireAuth } from "@/lib/require-auth";

export async function GET() {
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

    // Latest 100 orders — used for the order list
    const orders = await prisma.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 100,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        address: true,
        items: {
          include: {
            product: true,
          },
        },
        delivery: {
          include: {
            rider: {
              select: {
                id: true,
                name: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    // All orders — used only for dashboard statistics
    const allOrders = await prisma.order.findMany({
      select: {
        status: true,
        totalAmount: true,
      },
    });

    const totalOrders = allOrders.length;

    const pendingOrders = allOrders.filter(
      (order) => order.status === "PLACED"
    ).length;

    const preparingOrders = allOrders.filter(
      (order) => order.status === "PREPARING"
    ).length;

    const outForDeliveryOrders = allOrders.filter(
      (order) => order.status === "OUT_FOR_DELIVERY"
    ).length;

    const deliveredOrders = allOrders.filter(
      (order) => order.status === "DELIVERED"
    ).length;

    const revenue = allOrders
      .filter(
        (order) => order.status !== "CANCELLED"
      )
      .reduce(
        (sum, order) => sum + order.totalAmount,
        0
      );

    return NextResponse.json({
      success: true,

      statistics: {
        totalOrders,
        pendingOrders,
        preparingOrders,
        outForDeliveryOrders,
        deliveredOrders,
        revenue,
      },

      orders,
    });
  } catch (error) {
    console.error(
      "Admin orders error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load admin orders",
      },
      { status: 500 }
    );
  }
}