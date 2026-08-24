import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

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

    const riders = await prisma.user.findMany({
      where: {
        role: "RIDER",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      riders,
    });
  } catch (error) {
    console.error(
      "Admin riders error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load riders",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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
  
      const body = await request.json();
  
      const name = body.name?.trim();
      const email = body.email?.toLowerCase().trim();
      const phone = body.phone?.trim() || null;
      const password = body.password;
  
      if (!name || !email || !password) {
        return NextResponse.json(
          {
            success: false,
            error: "Name, email and password are required",
          },
          { status: 400 }
        );
      }
  
      if (password.length < 8) {
        return NextResponse.json(
          {
            success: false,
            error: "Password must be at least 8 characters",
          },
          { status: 400 }
        );
      }
  
      const existingUser = await prisma.user.findUnique({
        where: {
          email,
        },
      });
  
      if (existingUser) {
        return NextResponse.json(
          {
            success: false,
            error: "An account with this email already exists",
          },
          { status: 409 }
        );
      }
  
      const hashedPassword = await bcrypt.hash(
        password,
        12
      );
  
      const rider = await prisma.user.create({
        data: {
          name,
          email,
          phone,
          password: hashedPassword,
          role: "RIDER",
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
        },
      });
  
      return NextResponse.json(
        {
          success: true,
          message: "Rider created successfully",
          rider,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error(
        "Create rider error:",
        error
      );
  
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create rider",
        },
        { status: 500 }
      );
    }
  }

  export async function PATCH(request: Request) {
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
  
      const body = await request.json();
      const riderId = body.riderId;
  
      if (!riderId) {
        return NextResponse.json(
          {
            success: false,
            error: "Rider ID is required",
          },
          { status: 400 }
        );
      }
  
      const rider = await prisma.user.findFirst({
        where: {
          id: riderId,
          role: "RIDER",
        },
      });
  
      if (!rider) {
        return NextResponse.json(
          {
            success: false,
            error: "Rider not found",
          },
          { status: 404 }
        );
      }
  
      await prisma.user.update({
        where: {
          id: rider.id,
        },
        data: {
          isActive: false,
        },
      });
  
      return NextResponse.json({
        success: true,
        message: "Rider removed successfully",
      });
    } catch (error) {
      console.error(
        "Remove rider error:",
        error
      );
  
      return NextResponse.json(
        {
          success: false,
          error: "Failed to remove rider",
        },
        { status: 500 }
      );
    }
  }