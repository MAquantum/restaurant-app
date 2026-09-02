import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Admin products GET error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}


export async function POST(request: Request) {
    try {
      const admin = await requireAdmin();
  
      if (!admin) {
        return NextResponse.json(
          {
            success: false,
            error: "Unauthorized",
          },
          { status: 401 }
        );
      }
  
      const body = await request.json();
  
      const {
        name,
        description,
        price,
        image,
        preparationTime,
        categoryId,
        isAvailable,
      } = body;
  
      if (!name || price === undefined || !categoryId) {
        return NextResponse.json(
          {
            success: false,
            error: "Name, price and category are required",
          },
          { status: 400 }
        );
      }
  
      const category = await prisma.category.findUnique({
        where: {
          id: categoryId,
        },
      });
  
      if (!category) {
        return NextResponse.json(
          {
            success: false,
            error: "Category not found",
          },
          { status: 400 }
        );
      }
  
      const product = await prisma.product.create({
        data: {
          name: name.trim(),
          description: description?.trim() || null,
          price: Number(price),
          servingSize: body.servingSize?.trim() || null,
          image: image?.trim() || null,
          preparationTime:
            preparationTime !== undefined
              ? Number(preparationTime)
              : 15,
          categoryId,
          isAvailable:
            isAvailable !== undefined
              ? Boolean(isAvailable)
              : true,
        },
        include: {
          category: true,
        },
      });
  
      return NextResponse.json(
        {
          success: true,
          product,
        },
        { status: 201 }
      );
    } catch (error) {
      console.error("Admin products POST error:", error);
  
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create product",
        },
        { status: 500 }
      );
    }
  }