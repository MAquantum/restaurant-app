import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/require-auth";

type OrderItemInput = {
  productId: string;
  quantity: number;
};

type AddressInput = {
  name: string;
  phone: string;
  addressLine: string;
  city: string;
  pincode: string;
  landmark?: string;
};

type CreateOrderBody = {
  addressId?: string;
  address?: AddressInput;
  items: OrderItemInput[];
};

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

const restaurant = await prisma.restaurant.findFirst();

if (restaurant && !restaurant.isOpen) {
  return NextResponse.json(
    {
      success: false,
      error: "Restaurant is currently closed. Please try again later.",
    },
    { status: 403 }
  );
}

const body =
  (await request.json()) as CreateOrderBody;

    const { addressId, address, items } = body;

    /*
     * A customer can either:
     * 1. Select an existing saved address using addressId
     * 2. Enter a new address using address
     */
    if (!addressId && !address) {
      return NextResponse.json(
        {
          success: false,
          error: "Delivery address is required",
        },
        { status: 400 }
      );
    }

    if (
      address &&
      (
        !address.name?.trim() ||
        !address.phone?.trim() ||
        !address.addressLine?.trim() ||
        !address.city?.trim() ||
        !address.pincode?.trim()
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Complete delivery address is required",
        },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Your cart is empty",
        },
        { status: 400 }
      );
    }

    for (const item of items) {
      if (
        !item.productId ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid cart item",
          },
          { status: 400 }
        );
      }
    }

    /*
     * Validate selected saved address belongs
     * to the currently logged-in customer.
     */
    let savedAddressId: string | null = null;

    if (addressId) {
      const savedAddress =
        await prisma.address.findFirst({
          where: {
            id: addressId,
            userId: user.id,
          },
        });

      if (!savedAddress) {
        return NextResponse.json(
          {
            success: false,
            error: "Selected address was not found",
          },
          { status: 404 }
        );
      }

      savedAddressId = savedAddress.id;
    }

    const productIds = [
      ...new Set(
        items.map((item) => item.productId)
      ),
    ];

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
        isAvailable: true,
      },
    });

    if (products.length !== productIds.length) {
      return NextResponse.json(
        {
          success: false,
          error:
            "One or more products are unavailable. Please review your cart.",
        },
        { status: 400 }
      );
    }

    let subtotal = 0;

    const orderItems = items.map((item) => {
      const product = products.find(
        (product) =>
          product.id === item.productId
      );

      if (!product) {
        throw new Error(
          `Product ${item.productId} not found`
        );
      }

      const itemTotal =
        product.price * item.quantity;

      subtotal += itemTotal;

      return {
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
      };
    });

    const deliveryCharge =
      subtotal >= 200 ? 0 : 15;

    const totalAmount =
      subtotal + deliveryCharge;

    const result = await prisma.$transaction(
      async (tx) => {
        let finalAddressId = savedAddressId;

        /*
         * Only create a new address when the customer
         * did NOT select an existing saved address.
         */
        if (!finalAddressId && address) {
          const newAddress =
            await tx.address.create({
              data: {
                userId: user.id,
                name: address.name.trim(),
                phone: address.phone.trim(),
                addressLine:
                  address.addressLine.trim(),
                city: address.city.trim(),
                pincode: address.pincode.trim(),
                landmark:
                  address.landmark?.trim() || null,
              },
            });

          finalAddressId = newAddress.id;
        }

        if (!finalAddressId) {
          throw new Error(
            "Unable to determine delivery address"
          );
        }

        const order =
          await tx.order.create({
            data: {
              userId: user.id,
              addressId: finalAddressId,
              subtotal,
              deliveryCharge,
              totalAmount,
              paymentMethod: "COD",
              paymentStatus: "PENDING",
              status: "PLACED",
              items: {
                create: orderItems,
              },
            },
            include: {
              items: {
                include: {
                  product: true,
                },
              },
              address: true,
            },
          });

        return order;
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        order: {
          id: result.id,
          subtotal: result.subtotal,
          deliveryCharge:
            result.deliveryCharge,
          totalAmount:
            result.totalAmount,
          status: result.status,
          paymentMethod:
            result.paymentMethod,
          paymentStatus:
            result.paymentStatus,
          address: result.address,
          items: result.items,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Create order error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to create order",
      },
      { status: 500 }
    );
  }
}