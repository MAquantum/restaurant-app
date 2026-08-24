"use client";

import { useCart } from "@/context/CartContext";
import Link from "next/link";

export default function CartPage() {
  const {
    items,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b border-[#201A16]/5 bg-[#FBF6EC]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-8 sm:py-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[#201A16] font-serif text-sm sm:text-base italic text-[#FBF6EC]">
                A
              </span>
              <span className="font-serif text-base sm:text-lg font-medium">
              Al Barka Food
              </span>
            </Link>

            <Link
              href="/menu"
              className="text-xs sm:text-sm font-medium text-[#4A4038] transition hover:text-[#A6402A]"
            >
              ← Browse Menu
            </Link>
          </div>
        </header>

        {/* Empty State */}
        <section className="flex min-h-[calc(100vh-65px)] items-center justify-center px-4 py-12">
          <div className="mx-auto max-w-sm text-center">
            <div className="mx-auto flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-white text-2xl sm:text-3xl shadow-sm">
              🛒
            </div>

            <h1 className="mt-5 font-serif text-2xl sm:text-3xl font-semibold">
              Your cart is empty
            </h1>

            <p className="mt-2.5 text-xs sm:text-sm text-[#4A4038]">
              Looks like you haven&apos;t added anything yet.
            </p>

            <Link
              href="/menu"
              className="mt-6 inline-block w-full sm:w-auto rounded-full bg-[#201A16] px-6 py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#A6402A]"
            >
              Explore Menu
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-10 border-b border-[#201A16]/5 bg-[#FBF6EC]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-8 sm:py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[#201A16] font-serif text-sm sm:text-base italic text-[#FBF6EC]">
              A
            </span>
            <span className="font-serif text-base sm:text-lg font-medium">
            Al Barka Food
            </span>
          </Link>

          <Link
            href="/menu"
            className="text-xs sm:text-sm font-medium text-[#4A4038] transition hover:text-[#A6402A]"
          >
            ← Continue Shopping
          </Link>
        </div>
      </header>

      {/* Content */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-12">
        {/* Title & Desktop Clear Cart */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
              Your Order
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
              Your Cart
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#4A4038]">
              {totalItems} item{totalItems === 1 ? "" : "s"} in your cart
            </p>
          </div>

          <button
            onClick={clearCart}
            className="hidden sm:inline-block rounded-full border border-[#201A16]/10 bg-white px-4 py-2 text-xs font-semibold text-[#4A4038] transition hover:border-red-200 hover:text-red-600"
          >
            Clear Cart
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
          {/* Cart Items List */}
          <div className="space-y-3.5 sm:space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex gap-3 sm:gap-5 rounded-2xl border border-[#201A16]/10 bg-white p-3.5 sm:p-5 shadow-xs"
              >
                {/* Image */}
                <div className="h-20 w-20 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-xl bg-[#F1E8DA]">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] sm:text-xs text-[#4A4038] text-center px-1">
                      No image
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 pr-1">
                      <h2 className="font-serif text-base sm:text-lg font-semibold truncate">
                        {item.name}
                      </h2>
                      <p className="mt-0.5 text-xs sm:text-sm text-[#4A4038]">
                        ₹{item.price.toFixed(0)}
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-xs sm:text-sm text-[#4A4038] transition hover:text-red-600 shrink-0"
                    >
                      Remove
                    </button>
                  </div>

                  {/* Quantity & Item Total */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-full border border-[#201A16]/10 bg-[#FBF6EC] overflow-hidden">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center text-base sm:text-lg transition hover:text-[#A6402A] active:bg-[#201A16]/5"
                      >
                        −
                      </button>

                      <span className="w-7 sm:w-8 text-center text-xs sm:text-sm font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center text-base sm:text-lg transition hover:text-[#A6402A] active:bg-[#201A16]/5"
                      >
                        +
                      </button>
                    </div>

                    <p className="font-semibold text-sm sm:text-base">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </p>
                  </div>
                </div>
              </article>
            ))}

            {/* Mobile Clear Cart Button */}
            <button
              onClick={clearCart}
              className="w-full rounded-xl border border-[#201A16]/10 bg-white py-3 text-xs sm:text-sm font-semibold text-[#4A4038] transition active:bg-gray-50 sm:hidden"
            >
              Clear Cart
            </button>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="h-fit rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6 lg:sticky lg:top-24 shadow-xs">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold">
              Order Summary
            </h2>

            <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4 border-b border-[#201A16]/10 pb-4 sm:pb-5">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-[#4A4038]">Subtotal</span>
                <span className="font-semibold">₹{subtotal.toFixed(0)}</span>
              </div>

              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-[#4A4038]">Delivery</span>
                <span className="text-xs sm:text-sm text-[#4A4038]">
                  Calculated at checkout
                </span>
              </div>
            </div>

            <div className="mt-4 sm:mt-5 flex items-center justify-between">
              <span className="font-serif text-base sm:text-lg font-semibold">
                Total
              </span>
              <span className="text-lg sm:text-xl font-semibold">
                ₹{subtotal.toFixed(0)}
              </span>
            </div>

            <div className="mt-5 sm:mt-6 space-y-2.5">
              <Link
                href="/checkout"
                className="block rounded-xl bg-[#201A16] px-5 py-3.5 text-center text-xs sm:text-sm font-semibold text-white transition hover:bg-[#A6402A]"
              >
                Proceed to Checkout
              </Link>

              <Link
                href="/menu"
                className="block rounded-xl border border-[#201A16]/10 px-5 py-3.5 text-center text-xs sm:text-sm font-semibold transition hover:border-[#A6402A]/40 hover:text-[#A6402A]"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}