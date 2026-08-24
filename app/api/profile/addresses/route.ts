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

    const addresses = await prisma.address.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      addresses,
    });
  } catch (error) {
    console.error(
      "Profile addresses error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load addresses",
      },
      { status: 500 }
    );
  }
}