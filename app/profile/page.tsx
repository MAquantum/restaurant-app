"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
};
type OrderItem = {
    id: string;
    quantity: number;
    price: number;
    product: {
      name: string;
      image: string | null;
    };
  };
  
  type Order = {
    id: string;
    subtotal: number;
    deliveryCharge: number;
    totalAmount: number;
    paymentMethod: string;
    paymentStatus: string;
    status: string;
    createdAt: string;
    items: OrderItem[];
    address: {
      name: string;
      phone: string;
      addressLine: string;
      city: string;
      pincode: string;
      landmark: string | null;
    };
  };

  type Address = {
    id: string;
    name: string;
    phone: string;
    addressLine: string;
    city: string;
    pincode: string;
    landmark: string | null;
  };

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
const [ordersLoading, setOrdersLoading] = useState(true);
const [cancellingOrderId, setCancellingOrderId] =
  useState<string | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
const [addressesLoading, setAddressesLoading] =
  useState(true);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  async function loadOrders() {
    try {
      setOrdersLoading(true);
  
      const response = await fetch(
        "/api/profile/orders",
        {
          cache: "no-store",
        }
      );
  
      const data = await response.json();
  
      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to load orders"
        );
      }
  
      setOrders(data.orders || []);
    } catch (error) {
      console.error(
        "Failed to load orders:",
        error
      );
    } finally {
      setOrdersLoading(false);
    }
  }

  async function loadAddresses() {
    try {
      setAddressesLoading(true);
  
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
    } catch (error) {
      console.error(
        "Failed to load addresses:",
        error
      );
    } finally {
      setAddressesLoading(false);
    }
  }
  async function handleCancelOrder(orderId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );
  
    if (!confirmed) return;
  
    try {
      setCancellingOrderId(orderId);
  
      const response = await fetch(
        `/api/orders/${orderId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "CANCELLED",
          }),
        }
      );
  
      const data = await response.json();
  
      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to cancel order"
        );
      }
  
      await loadOrders();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to cancel order"
      );
    } finally {
      setCancellingOrderId(null);
    }
  }

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me");

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Failed to load profile"
          );
        }

        if (!data.user) {
          router.replace("/login");
          return;
        }

        setUser(data.user);
        await loadOrders();
        await loadAddresses();
      } catch (err) {
        console.error(err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      router.replace("/");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#201A16]/15 border-t-[#A6402A]" />

          <p className="mt-4 text-sm text-[#4A4038]">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC] px-5">
        <div className="text-center">
          <p className="text-lg font-semibold">
            Something went wrong
          </p>

          <p className="mt-2 text-sm text-[#4A4038]">
            {error}
          </p>

          <Link
            href="/"
            className="mt-5 inline-block rounded-full bg-[#201A16] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  const firstLetter = user.name
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">

      {/* Header */}
      <header className="border-b border-[#201A16]/5 bg-[#FBF6EC]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">

          <Link
            href="/"
            className="flex items-center gap-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#201A16] font-serif text-base italic text-[#FBF6EC]">
              A
            </span>

            <span className="font-serif text-lg font-medium tracking-tight">
            Al Barka Food
            </span>
          </Link>

          <Link
            href="/"
            className="text-sm font-medium text-[#4A4038] transition hover:text-[#A6402A]"
          >
            ← Back to Home
          </Link>

        </div>
      </header>

      {/* Profile */}
      <section className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">

        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
            Your Account
          </p>

          <h1 className="mt-2 font-serif text-4xl font-semibold">
            Profile
          </h1>

          <p className="mt-3 text-sm text-[#4A4038]">
            Manage your account information and orders.
          </p>
        </div>

        {/* Profile Card */}
        <div className="overflow-hidden rounded-3xl border border-[#201A16]/10 bg-white shadow-sm">

          {/* User header */}
          <div className="flex flex-col gap-5 border-b border-[#201A16]/10 p-6 sm:flex-row sm:items-center sm:p-8">

            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#201A16] font-serif text-3xl text-[#FBF6EC]">
              {firstLetter}
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold">
                {user.name}
              </h2>

              <p className="mt-1 text-sm text-[#4A4038]">
                {user.email}
              </p>

              <span className="mt-3 inline-block rounded-full bg-[#F1E8DA] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#A6402A]">
                Customer
              </span>
            </div>

          </div>

          {/* Account information */}
          <div className="p-6 sm:p-8">

            <h3 className="font-serif text-xl font-semibold">
              Account Information
            </h3>

            <div className="mt-5 divide-y divide-[#201A16]/10">

              {/* Name */}
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-[#4A4038]">
                  Full Name
                </span>

                <span className="text-sm font-semibold">
                  {user.name}
                </span>
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-[#4A4038]">
                  Email
                </span>

                <span className="text-sm font-semibold">
                  {user.email}
                </span>
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-[#4A4038]">
                  Phone
                </span>

                <span className="text-sm font-semibold">
                  {user.phone || "Not added"}
                </span>
              </div>

            </div>

          </div>

          {/* Actions */}
          <div className="border-t border-[#201A16]/10 bg-[#FBF6EC]/50 p-6 sm:p-8">

            <div className="grid gap-3 sm:grid-cols-2">

              <Link
                href="/menu"
                className="rounded-xl border border-[#201A16]/10 bg-white px-5 py-3 text-center text-sm font-semibold transition hover:border-[#A6402A]/40 hover:text-[#A6402A]"
              >
                Browse Menu
              </Link>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-xl bg-[#201A16] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut
                  ? "Logging Out..."
                  : "Logout"}
              </button>

            </div>

          </div>

        </div>

        
        {/* Orders */}
<div className="mt-6 rounded-2xl border border-[#201A16]/10 bg-white p-6 sm:p-8">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#A6402A]">
        Order History
      </p>

      <h3 className="mt-2 font-serif text-2xl font-semibold">
        Recent Orders
      </h3>
    </div>
  </div>

  {ordersLoading ? (
    <div className="py-12 text-center">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#201A16]/15 border-t-[#A6402A]" />
      <p className="mt-3 text-sm text-[#4A4038]">
        Loading your orders...
      </p>
    </div>
  ) : orders.length === 0 ? (
    <div className="py-12 text-center">
      <p className="font-serif text-xl font-semibold">
        No orders yet
      </p>

      <p className="mt-2 text-sm text-[#4A4038]">
        Your orders will appear here after you place one.
      </p>

      <Link
        href="/menu"
        className="mt-5 inline-block rounded-full bg-[#201A16] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
      >
        Browse Menu
      </Link>
    </div>
  ) : (
    <div className="mt-6 space-y-4">
      {orders.map((order) => {
        const canCancel =
          order.status === "PLACED";

        return (
          <div
            key={order.id}
            className="rounded-2xl border border-[#201A16]/10 p-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs text-[#4A4038]">
                  Order #{order.id.slice(-8).toUpperCase()}
                </p>

                <p className="mt-1 text-xs text-[#4A4038]">
                  {new Date(
                    order.createdAt
                  ).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>

              <span
                className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                  order.status === "DELIVERED"
                    ? "bg-green-50 text-green-700"
                    : order.status === "CANCELLED"
                    ? "bg-red-50 text-red-700"
                    : order.status === "PLACED"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-blue-50 text-blue-700"
                }`}
              >
                {order.status
                  .replaceAll("_", " ")
                  .toLowerCase()
                  .replace(/\b\w/g, (letter) =>
                    letter.toUpperCase()
                  )}
              </span>
            </div>

            <div className="mt-4 border-t border-[#201A16]/10 pt-4">
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <span className="text-[#4A4038]">
                      {item.product.name} ×{" "}
                      {item.quantity}
                    </span>

                    <span className="font-medium">
                      ₹
                      {(
                        item.price *
                        item.quantity
                      ).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-[#201A16]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-[#4A4038]">
                  Total
                </p>

                <p className="mt-0.5 text-lg font-semibold">
                  ₹{order.totalAmount.toFixed(2)}
                </p>
              </div>

              {canCancel && (
                <button
                  onClick={() =>
                    handleCancelOrder(order.id)
                  }
                  disabled={
                    cancellingOrderId === order.id
                  }
                  className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cancellingOrderId === order.id
                    ? "Cancelling..."
                    : "Cancel Order"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  )}
</div>

{/* Saved Addresses */}
<div className="mt-6 rounded-2xl border border-[#201A16]/10 bg-white p-6 sm:p-8">
  <div>
    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#A6402A]">
      Delivery
    </p>

    <h3 className="mt-2 font-serif text-2xl font-semibold">
      Saved Addresses
    </h3>

    <p className="mt-2 text-sm text-[#4A4038]">
      Your saved delivery addresses.
    </p>
  </div>

  {addressesLoading ? (
    <div className="py-10 text-center">
      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#201A16]/15 border-t-[#A6402A]" />

      <p className="mt-3 text-sm text-[#4A4038]">
        Loading addresses...
      </p>
    </div>
  ) : addresses.length === 0 ? (
    <div className="py-10 text-center">
      <p className="font-serif text-lg font-semibold">
        No saved addresses
      </p>

      <p className="mt-2 text-sm text-[#4A4038]">
        Add an address during checkout to save it here.
      </p>
    </div>
  ) : (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {addresses.map((address) => (
        <div
          key={address.id}
          className="rounded-2xl border border-[#201A16]/10 p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">
                {address.name}
              </p>

              <p className="mt-1 text-sm text-[#4A4038]">
                {address.phone}
              </p>
            </div>

            <span className="rounded-full bg-[#F1E8DA] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A6402A]">
              Saved
            </span>
          </div>

          <div className="mt-4 text-sm leading-relaxed text-[#4A4038]">
            <p>{address.addressLine}</p>

            <p>
              {address.city} - {address.pincode}
            </p>

            {address.landmark && (
              <p className="mt-1">
                Landmark: {address.landmark}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  )}
</div>

      </section>

    </main>
  );
}