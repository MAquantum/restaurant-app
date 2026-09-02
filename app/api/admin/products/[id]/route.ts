import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: Request,
  context: RouteContext
) {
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

    const { id } = await context.params;
    const body = await request.json();

    const existingProduct = await prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!existingProduct) {
      return NextResponse.json(
        {
          success: false,
          error: "Product not found",
        },
        { status: 404 }
      );
    }

    if (body.categoryId !== undefined) {
      const category = await prisma.category.findUnique({
        where: {
          id: body.categoryId,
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
    }

    const product = await prisma.product.update({
      where: {
        id,
      },
      data: {
        ...(body.name !== undefined && {
          name: body.name.trim(),
        }),

        ...(body.description !== undefined && {
          description: body.description?.trim() || null,
        }),

        ...(body.price !== undefined && {
          price: Number(body.price),
        }),
        ...(body.servingSize !== undefined && {
          servingSize: body.servingSize?.trim() || null,
        }),

        ...(body.image !== undefined && {
          image: body.image?.trim() || null,
        }),

        ...(body.preparationTime !== undefined && {
          preparationTime: Number(body.preparationTime),
        }),

        ...(body.categoryId !== undefined && {
          categoryId: body.categoryId,
        }),

        ...(body.isAvailable !== undefined && {
          isAvailable: Boolean(body.isAvailable),
        }),
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Admin products PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update product",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext
) {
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

    const { id } = await context.params;

    const existingProduct = await prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!existingProduct) {
      return NextResponse.json(
        {
          success: false,
          error: "Product not found",
        },
        { status: 404 }
      );
    }

    const orderItemCount = await prisma.orderItem.count({
      where: {
        productId: id,
      },
    });

    if (orderItemCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "This product is already part of an order and cannot be deleted. Disable it instead.",
        },
        { status: 409 }
      );
    }

    await prisma.product.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Admin products DELETE error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete product",
      },
      { status: 500 }
    );
  }
}