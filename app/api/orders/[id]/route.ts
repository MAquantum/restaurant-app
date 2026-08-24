import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/require-auth";

export async function GET(
  _request: Request,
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

    const { id } = await context.params;

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        address: true,
        items: {
          include: {
            product: true,
          },
        },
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

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    console.error(
      "Get order error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to get order",
      },
      { status: 500 }
    );
  }
}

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
  
      const { id } = await context.params;
  
      const body = await request.json();
      const { status } = body;
  
      if (status !== "CANCELLED") {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid order status",
          },
          { status: 400 }
        );
      }
  
      const order = await prisma.order.findFirst({
        where: {
          id,
          userId: user.id,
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
  
      if (order.status !== "PLACED") {
        return NextResponse.json(
          {
            success: false,
            error:
              "This order can no longer be cancelled.",
          },
          { status: 400 }
        );
      }
  
      const updatedOrder =
        await prisma.order.update({
          where: {
            id: order.id,
          },
          data: {
            status: "CANCELLED",
          },
        });
  
      return NextResponse.json({
        success: true,
        message: "Order cancelled successfully",
        order: updatedOrder,
      });
    } catch (error) {
      console.error(
        "Cancel order error:",
        error
      );
  
      return NextResponse.json(
        {
          success: false,
          error: "Failed to cancel order",
        },
        { status: 500 }
      );
    }
  }