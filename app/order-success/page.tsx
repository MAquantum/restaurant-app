"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";

type Order = {
  id: string;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  address: {
    name: string;
    phone: string;
    addressLine: string;
    city: string;
    pincode: string;
    landmark: string | null;
  };
};

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

  const { clearCart } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) {
      setError("Order ID is missing.");
      setLoading(false);
      return;
    }

    async function loadOrder() {
      try {
        const response = await fetch(
          `/api/orders/${orderId}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          setError(
            data.error || "Unable to load your order."
          );
          return;
        }

        setOrder(data.order);

        // Clear cart only after successful order retrieval.
        clearCart();
      } catch (err) {
        console.error(
          "Order confirmation error:",
          err
        );

        setError(
          "Unable to load your order. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    loadOrder();
  }, [orderId, clearCart]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC] px-5">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#201A16]/20 border-t-[#A6402A]" />

          <p className="mt-5 text-sm text-[#4A4038]">
            Loading your order...
          </p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC] px-5 text-[#201A16]">
        <div className="w-full max-w-md text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-3xl">
            !
          </div>

          <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-semibold">
            Something went wrong
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#4A4038]">
            {error || "We could not find this order."}
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#201A16] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
          >
            Go Home
          </Link>

        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">

      {/* Header */}
      <header className="border-b border-[#201A16]/5">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

          <Link
            href="/"
            className="flex min-w-0 items-center gap-2"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#201A16] font-[family-name:var(--font-display)] text-base italic text-[#FBF6EC]">
              A
            </span>

            <span className="truncate font-[family-name:var(--font-display)] text-lg font-medium sm:text-xl">
            Al Barka Food
            </span>
          </Link>

          <Link
            href="/menu"
            className="shrink-0 text-sm font-medium text-[#4A4038] transition hover:text-[#A6402A]"
          >
            Browse Menu
          </Link>

        </div>
      </header>

      {/* Confirmation */}
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">

        <div className="text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#5C6B4C]/10 text-3xl text-[#5C6B4C]">
            ✓
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
            Order Confirmed
          </p>

          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold sm:text-4xl">
            Thank you for your order!
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#4A4038]">
            Your order has been successfully placed.
            We&apos;ll prepare it fresh and get it on its way
            to you.
          </p>

        </div>

        {/* Order ID */}
        <div className="mt-8 rounded-2xl border border-[#201A16]/10 bg-white p-5 text-center sm:p-6">

          <p className="text-xs font-semibold uppercase tracking-wide text-[#4A4038]">
            Order ID
          </p>

          <p className="mt-2 break-all font-mono text-sm font-semibold sm:text-base">
            {order.id}
          </p>

          <div className="mt-4 inline-flex rounded-full bg-[#FBF6EC] px-4 py-2 text-xs font-semibold">
            {order.status}
          </div>

        </div>

        {/* Details */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">

          {/* Delivery */}
          <section className="rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6">

            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              Delivery Address
            </h2>

            <div className="mt-4 space-y-1.5 text-sm leading-relaxed text-[#4A4038]">

              <p className="font-semibold text-[#201A16]">
                {order.address.name}
              </p>

              <p>{order.address.phone}</p>

              <p>{order.address.addressLine}</p>

              <p>
                {order.address.city} —{" "}
                {order.address.pincode}
              </p>

              {order.address.landmark && (
                <p>
                  Landmark:{" "}
                  {order.address.landmark}
                </p>
              )}

            </div>

          </section>

          {/* Payment */}
          <section className="rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6">

            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              Payment
            </h2>

            <div className="mt-4">

              <p className="text-sm font-semibold">
                Cash on Delivery
              </p>

              <p className="mt-1 text-xs leading-relaxed text-[#4A4038]">
                Pay ₹{order.totalAmount.toFixed(0)} when
                your order arrives.
              </p>

              <div className="mt-4 inline-flex rounded-full bg-[#FBF6EC] px-3 py-1.5 text-xs font-semibold">
                Payment Pending
              </div>

            </div>

          </section>

        </div>

        {/* Amount */}
        <section className="mt-6 rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6">

          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
            Order Total
          </h2>

          <div className="mt-5 space-y-3 text-sm">

            <div className="flex justify-between">
              <span className="text-[#4A4038]">
                Subtotal
              </span>

              <span>
                ₹{order.subtotal.toFixed(0)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-[#4A4038]">
                Delivery
              </span>

              <span>
                {order.deliveryCharge === 0
                  ? "FREE"
                  : `₹${order.deliveryCharge.toFixed(0)}`}
              </span>
            </div>

            <div className="flex justify-between border-t border-[#201A16]/10 pt-4">

              <span className="font-[family-name:var(--font-display)] text-lg font-semibold">
                Total
              </span>

              <span className="text-xl font-semibold">
                ₹{order.totalAmount.toFixed(0)}
              </span>

            </div>

          </div>

        </section>

        {/* Actions */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2">

          <Link
            href="/menu"
            className="flex min-h-12 items-center justify-center rounded-xl bg-[#201A16] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
          >
            Order More Food
          </Link>

          <Link
            href="/profile"
            className="flex min-h-12 items-center justify-center rounded-xl border border-[#201A16]/10 bg-white px-5 py-3.5 text-sm font-semibold transition hover:border-[#A6402A]/40 hover:text-[#A6402A]"
          >
            View My Profile
          </Link>

        </div>

      </section>

    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#201A16]/20 border-t-[#A6402A]" />
        </main>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}