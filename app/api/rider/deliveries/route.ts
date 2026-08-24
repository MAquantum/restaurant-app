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

    if (user.role !== "RIDER") {
      return NextResponse.json(
        {
          success: false,
          error: "Rider access required",
        },
        { status: 403 }
      );
    }

    const deliveries =
      await prisma.delivery.findMany({
        where: {
          riderId: user.id,
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          order: {
            include: {
              user: {
                select: {
                  name: true,
                  phone: true,
                },
              },
              address: true,
              items: {
                include: {
                  product: true,
                },
              },
            },
          },
        },
      });

    return NextResponse.json({
      success: true,
      deliveries,
    });
  } catch (error) {
    console.error(
      "Rider deliveries error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load deliveries",
      },
      { status: 500 }
    );
  }
}