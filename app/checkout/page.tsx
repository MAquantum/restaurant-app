"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function CheckoutPage() {
  const { items, subtotal } = useCart();

  const [paymentMethod, setPaymentMethod] = useState("COD");

  const deliveryCharge = subtotal >= 499 ? 0 : 40;
  const total = subtotal + deliveryCharge;

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC] px-5 text-[#201A16]">
        <div className="w-full max-w-md text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-3xl shadow-sm">
            🛒
          </div>

          <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-semibold sm:text-4xl">
            Your cart is empty
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#4A4038]">
            Add some delicious dishes before proceeding
            to checkout.
          </p>

          <Link
            href="/menu"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#201A16] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
          >
            Browse Menu
          </Link>

        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">

      {/* Header */}
      <header className="border-b border-[#201A16]/5 bg-[#FBF6EC]/95">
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
            href="/cart"
            className="shrink-0 text-sm font-medium text-[#4A4038] transition hover:text-[#A6402A]"
          >
            ← Cart
          </Link>

        </div>
      </header>

      {/* Main */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">

        {/* Heading */}
        <div className="mb-8 sm:mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
            Step 1 of 3
          </p>

          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold sm:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4A4038]">
            Review your order and select your payment
            method before adding your delivery address.
          </p>
        </div>

        {/* Checkout Layout */}
        <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">

          {/* Left */}
          <div className="space-y-6">

            {/* Order Items */}
            <section className="rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6">

              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
                    Your Order
                  </h2>

                  <p className="mt-1 text-xs text-[#4A4038]">
                    {items.reduce(
                      (sum, item) => sum + item.quantity,
                      0
                    )}{" "}
                    item
                    {items.reduce(
                      (sum, item) => sum + item.quantity,
                      0
                    ) === 1
                      ? ""
                      : "s"}
                  </p>
                </div>

                <Link
                  href="/cart"
                  className="text-xs font-semibold text-[#A6402A] hover:underline"
                >
                  Edit Cart
                </Link>
              </div>

              <div className="mt-5 divide-y divide-[#201A16]/8">

                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
                  >

                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F1E8DA] sm:h-20 sm:w-20">

                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[10px] text-[#4A4038]">
                          No image
                        </div>
                      )}

                    </div>

                    <div className="min-w-0 flex-1">

                      <div className="flex items-start justify-between gap-3">

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-[#201A16] sm:text-base">
                            {item.name}
                          </h3>

                          <p className="mt-1 text-xs text-[#4A4038]">
                            ₹{item.price.toFixed(0)} ×{" "}
                            {item.quantity}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-semibold">
                          ₹
                          {(
                            item.price * item.quantity
                          ).toFixed(0)}
                        </p>

                      </div>

                    </div>

                  </div>
                ))}

              </div>

            </section>

            {/* Payment */}
            <section className="rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6">

              <div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
                  Payment Method
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-[#4A4038]">
                  Choose how you would like to pay for
                  your order.
                </p>
              </div>

              <div className="mt-5">

                <button
                  type="button"
                  onClick={() => setPaymentMethod("COD")}
                  className={`flex min-h-[72px] w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                    paymentMethod === "COD"
                      ? "border-[#A6402A] bg-[#A6402A]/5"
                      : "border-[#201A16]/10 hover:border-[#201A16]/20"
                  }`}
                >

                  <div
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      paymentMethod === "COD"
                        ? "border-[#A6402A]"
                        : "border-[#201A16]/30"
                    }`}
                  >
                    {paymentMethod === "COD" && (
                      <div className="h-2.5 w-2.5 rounded-full bg-[#A6402A]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-xs text-[#4A4038]">
                      Pay in cash when your order arrives.
                    </p>
                  </div>

                </button>

              </div>

            </section>

            {/* Continue */}
            <div className="lg:hidden">

              <Link
                href="/checkout/address"
                className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#201A16] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
              >
                Continue to Address
              </Link>

            </div>

          </div>

          {/* Right - Summary */}
          <aside className="h-fit rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6 lg:sticky lg:top-6">

            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 border-b border-[#201A16]/10 pb-5">

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#4A4038]">
                  Subtotal
                </span>

                <span className="font-medium">
                  ₹{subtotal.toFixed(0)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-[#4A4038]">
                  Delivery
                </span>

                <span className="text-right font-medium">
                  {deliveryCharge === 0
                    ? "FREE"
                    : `₹${deliveryCharge}`}
                </span>
              </div>

              {deliveryCharge > 0 && (
                <p className="text-xs leading-relaxed text-[#4A4038]">
                  Free delivery on orders above ₹499.
                </p>
              )}

            </div>

            <div className="mt-5 flex items-center justify-between gap-4">

              <span className="font-[family-name:var(--font-display)] text-lg font-semibold">
                Total
              </span>

              <span className="text-xl font-semibold">
                ₹{total.toFixed(0)}
              </span>

            </div>

            <div className="mt-6 hidden lg:block">

              <Link
                href="/checkout/address"
                className="flex min-h-12 w-full items-center justify-center rounded-xl bg-[#201A16] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
              >
                Continue to Address
              </Link>

            </div>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-[#4A4038]">
              By continuing, you agree to our ordering
              terms and confirm that your order details
              are correct.
            </p>

          </aside>

        </div>

      </section>

    </main>
  );
}