import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/require-auth";

export async function GET() {
  try {
    const auth = await requireAuth();

    if (!auth) {
      return NextResponse.json({
        success: true,
        user: null,
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: auth.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    if (!user) {
      return NextResponse.json({
        success: true,
        user: null,
      });
    }

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Auth me error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to get current user",
      },
      { status: 500 }
    );
  }
}