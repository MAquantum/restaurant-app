"use client";
import {
    FormEvent,
    useEffect,
    useState,
  } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
type Address = {
    id: string;
    name: string;
    phone: string;
    addressLine: string;
    city: string;
    pincode: string;
    landmark: string | null;
  };

export default function AddressPage() {
  const { items, subtotal } = useCart();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    addressLine: "",
    city: "",
    pincode: "",
    landmark: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
const [addressesLoading, setAddressesLoading] =
  useState(true);
const [selectedAddressId, setSelectedAddressId] =
  useState<string | null>(null);
const [addingNewAddress, setAddingNewAddress] =
  useState(false);
  const deliveryCharge = subtotal >= 200 ? 0 : 15;
  const total = subtotal + deliveryCharge;
  useEffect(() => {
    async function loadAddresses() {
      try {
        const response = await fetch(
          "/api/profile/addresses",
          {
            cache: "no-store",
          }
        );
  
        const data = await response.json();
  
        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Failed to load addresses"
          );
        }
  
        setAddresses(data.addresses || []);
  
        if (data.addresses?.length > 0) {
          setSelectedAddressId(
            data.addresses[0].id
          );
        } else {
          setAddingNewAddress(true);
        }
      } catch (error) {
        console.error(
          "Failed to load saved addresses:",
          error
        );
  
        // If loading fails, keep the new-address form available.
        setAddingNewAddress(true);
      } finally {
        setAddressesLoading(false);
      }
    }
  
    loadAddresses();
  }, []);

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
  
    // Validate address only when adding a new address
    if (addingNewAddress || !selectedAddressId) {
      if (!form.name.trim()) {
        setError("Please enter your full name.");
        return;
      }
  
      if (!/^[0-9]{10}$/.test(form.phone)) {
        setError(
          "Please enter a valid 10-digit phone number."
        );
        return;
      }
  
      if (!form.addressLine.trim()) {
        setError("Please enter your address.");
        return;
      }
  
      if (!form.city.trim()) {
        setError("Please enter your city.");
        return;
      }
  
      if (!/^[0-9]{6}$/.test(form.pincode)) {
        setError(
          "Please enter a valid 6-digit pincode."
        );
        return;
      }
    }
  
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
  
    try {
      setSubmitting(true);
  
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          addressId:
            selectedAddressId && !addingNewAddress
              ? selectedAddressId
              : undefined,
  
          address:
            !selectedAddressId || addingNewAddress
              ? form
              : undefined,
  
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }),
      });
  
      const data = await response.json();
  
      if (!response.ok || !data.success) {
        setError(
          data.error ||
            "Failed to place your order. Please try again."
        );
        return;
      }
  
      window.location.href =
        `/order-success?id=${data.order.id}`;
    } catch (error) {
      console.error(
        "Order submission error:",
        error
      );
  
      setError(
        "Something went wrong while placing your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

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
            Add some dishes before entering your delivery
            address.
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
            href="/checkout"
            className="shrink-0 text-sm font-medium text-[#4A4038] transition hover:text-[#A6402A]"
          >
            ← Checkout
          </Link>

        </div>
      </header>

      {/* Progress */}
      <div className="border-b border-[#201A16]/5 bg-white/50">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 text-xs sm:px-6 lg:px-8">

          <span className="font-semibold text-[#A6402A]">
            1. Checkout
          </span>

          <span className="text-[#201A16]/30">
            →
          </span>

          <span className="font-semibold text-[#201A16]">
            2. Address
          </span>

          <span className="text-[#201A16]/30">
            →
          </span>

          <span className="text-[#4A4038]">
            3. Place Order
          </span>

        </div>
      </div>

      {/* Main */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">

        <div className="mb-8 sm:mb-10">

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
            Step 2 of 3
          </p>

          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold sm:text-4xl">
            Delivery Address
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4A4038]">
            Tell us where you&apos;d like your order delivered.
          </p>

        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">

          {/* Address Form */}
          <form
            onSubmit={handleSubmit}
            
            className="rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6"
          >
            {!addressesLoading && (
  <div className="mb-6">
    <div className="mb-4">
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#A6402A]">
        Delivery Address
      </p>

      <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold">
        Choose an Address
      </h2>
    </div>

    {addresses.length > 0 && (
      <div className="space-y-3">
        {addresses.map((address) => {
          const selected =
            selectedAddressId === address.id &&
            !addingNewAddress;

          return (
            <button
              key={address.id}
              type="button"
              onClick={() => {
                setSelectedAddressId(address.id);
                setAddingNewAddress(false);
                setError("");
              }}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                selected
                  ? "border-[#A6402A] bg-[#F1E8DA]/60 ring-2 ring-[#A6402A]/10"
                  : "border-[#201A16]/10 bg-white hover:border-[#A6402A]/40"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    selected
                      ? "border-[#A6402A] bg-[#A6402A] text-white"
                      : "border-[#201A16]/20"
                  }`}
                >
                  {selected && (
                    <span className="text-xs">✓</span>
                  )}
                </span>

                <div>
                  <p className="font-semibold">
                    {address.name}
                  </p>

                  <p className="mt-1 text-sm text-[#4A4038]">
                    {address.phone}
                  </p>

                  <p className="mt-2 text-sm leading-relaxed text-[#4A4038]">
                    {address.addressLine}
                    <br />
                    {address.city} - {address.pincode}
                  </p>

                  {address.landmark && (
                    <p className="mt-1 text-xs text-[#4A4038]">
                      Landmark: {address.landmark}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    )}

    <button
      type="button"
      onClick={() => {
        setAddingNewAddress(true);
        setSelectedAddressId(null);
        setError("");
      }}
      className={`mt-3 w-full rounded-2xl border p-4 text-left text-sm font-semibold transition ${
        addingNewAddress
          ? "border-[#A6402A] bg-[#F1E8DA]/60 text-[#A6402A]"
          : "border-dashed border-[#201A16]/20 hover:border-[#A6402A]/40 hover:text-[#A6402A]"
      }`}
    >
      + Add New Address
    </button>
  </div>
)}

            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              Delivery Details
            </h2>
            {addingNewAddress && (
  <>

            <div className="mt-6 space-y-5">

                     

              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium"
                >
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    updateField(
                      "name",
                      event.target.value
                    )
                  }
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className="min-h-12 w-full rounded-xl border border-[#201A16]/10 bg-[#FBF6EC]/40 px-4 text-sm outline-none transition placeholder:text-[#4A4038]/50 focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium"
                >
                  Phone Number
                </label>

                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.phone}
                  onChange={(event) =>
                    updateField(
                      "phone",
                      event.target.value.replace(
                        /\D/g,
                        ""
                      )
                    )
                  }
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  className="min-h-12 w-full rounded-xl border border-[#201A16]/10 bg-[#FBF6EC]/40 px-4 text-sm outline-none transition placeholder:text-[#4A4038]/50 focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="addressLine"
                  className="mb-2 block text-sm font-medium"
                >
                  Address
                </label>

                <textarea
                  id="addressLine"
                  value={form.addressLine}
                  onChange={(event) =>
                    updateField(
                      "addressLine",
                      event.target.value
                    )
                  }
                  placeholder="House/flat number, street, locality"
                  autoComplete="street-address"
                  rows={4}
                  className="w-full resize-none rounded-xl border border-[#201A16]/10 bg-[#FBF6EC]/40 px-4 py-3 text-sm outline-none transition placeholder:text-[#4A4038]/50 focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

              {/* City + Pincode */}
              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-sm font-medium"
                  >
                    City
                  </label>

                  <input
                    id="city"
                    type="text"
                    value={form.city}
                    onChange={(event) =>
                      updateField(
                        "city",
                        event.target.value
                      )
                    }
                    placeholder="Your city"
                    autoComplete="address-level2"
                    className="min-h-12 w-full rounded-xl border border-[#201A16]/10 bg-[#FBF6EC]/40 px-4 text-sm outline-none transition placeholder:text-[#4A4038]/50 focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pincode"
                    className="mb-2 block text-sm font-medium"
                  >
                    Pincode
                  </label>

                  <input
                    id="pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(event) =>
                      updateField(
                        "pincode",
                        event.target.value.replace(
                          /\D/g,
                          ""
                        )
                      )
                    }
                    placeholder="6-digit pincode"
                    autoComplete="postal-code"
                    className="min-h-12 w-full rounded-xl border border-[#201A16]/10 bg-[#FBF6EC]/40 px-4 text-sm outline-none transition placeholder:text-[#4A4038]/50 focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                  />
                </div>

              </div>

              {/* Landmark */}
              <div>
                <label
                  htmlFor="landmark"
                  className="mb-2 block text-sm font-medium"
                >
                  Landmark{" "}
                  <span className="font-normal text-[#4A4038]">
                    (Optional)
                  </span>
                </label>

                <input
                  id="landmark"
                  type="text"
                  value={form.landmark}
                  onChange={(event) =>
                    updateField(
                      "landmark",
                      event.target.value
                    )
                  }
                  placeholder="Nearby landmark"
                  className="min-h-12 w-full rounded-xl border border-[#201A16]/10 bg-[#FBF6EC]/40 px-4 text-sm outline-none transition placeholder:text-[#4A4038]/50 focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

            </div>
            </>
        )}
        

            {/* Error */}
            {error && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
  type="submit"
  disabled={submitting}
  className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl bg-[#201A16] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-60"
>
  {submitting ? "Placing Order..." : "Place Order"}
</button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-[#4A4038]">
              Payment method:{" "}
              <span className="font-semibold">
                Cash on Delivery
              </span>
            </p>

          </form>

          {/* Order Summary */}
          <aside className="h-fit rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-6 lg:sticky lg:top-6">

            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
              Order Summary
            </h2>

            <div className="mt-5 space-y-3 border-b border-[#201A16]/10 pb-5">

              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {item.name}
                    </p>

                    <p className="mt-0.5 text-xs text-[#4A4038]">
                      {item.quantity} × ₹
                      {item.price.toFixed(0)}
                    </p>
                  </div>

                  <span className="shrink-0 font-medium">
                    ₹
                    {(
                      item.price * item.quantity
                    ).toFixed(0)}
                  </span>
                </div>
              ))}

            </div>

            <div className="mt-5 space-y-4">

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#4A4038]">
                  Subtotal
                </span>

                <span className="font-medium">
                  ₹{subtotal.toFixed(0)}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#4A4038]">
                  Delivery
                </span>

                <span className="font-medium">
                  {deliveryCharge === 0
                    ? "FREE"
                    : `₹${deliveryCharge}`}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-[#201A16]/10 pt-4">

                <span className="font-[family-name:var(--font-display)] text-lg font-semibold">
                  Total
                </span>

                <span className="text-xl font-semibold">
                  ₹{total.toFixed(0)}
                </span>

              </div>

            </div>

            <div className="mt-5 rounded-xl bg-[#FBF6EC] p-4">

              <p className="text-xs font-semibold uppercase tracking-wide text-[#A6402A]">
                Payment
              </p>

              <p className="mt-1 text-sm font-medium">
                Cash on Delivery
              </p>

              <p className="mt-1 text-xs leading-relaxed text-[#4A4038]">
                Pay the delivery rider when your order
                arrives.
              </p>

            </div>

          </aside>

        </div>

      </section>

    </main>
  );
}