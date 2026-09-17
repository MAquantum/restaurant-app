"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type OrderStatus =
  | "PLACED"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "RIDER_ASSIGNED"
  | "RIDER_ACCEPTED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

type Order = {
  id: string;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;

  user: {
    name: string;
    email: string;
    phone: string | null;
  };

  address: {
    name: string;
    phone: string;
    addressLine: string;
    city: string;
    pincode: string;
    landmark: string | null;
  };

  items: {
    id: string;
    quantity: number;
    price: number;
    product: {
      name: string;
    };
  }[];

  delivery: {
    rider: {
      name: string;
      phone: string | null;
    };
  } | null;
};

type Statistics = {
  totalOrders: number;
  pendingOrders: number;
  preparingOrders: number;
  outForDeliveryOrders: number;
  deliveredOrders: number;
  revenue: number;
};
type Rider = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };

function formatStatus(status: OrderStatus) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function statusClass(status: OrderStatus) {
  switch (status) {
    case "PLACED":
      return "bg-amber-50 text-amber-700";

    case "ACCEPTED":
    case "PREPARING":
      return "bg-blue-50 text-blue-700";

    case "READY":
    case "RIDER_ASSIGNED":
    case "RIDER_ACCEPTED":
      return "bg-purple-50 text-purple-700";

    case "OUT_FOR_DELIVERY":
      return "bg-orange-50 text-orange-700";

    case "DELIVERED":
      return "bg-green-50 text-green-700";

    case "CANCELLED":
      return "bg-red-50 text-red-700";

    default:
      return "bg-gray-50 text-gray-700";
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [newOrderAlert, setNewOrderAlert] = useState(false);
const previousOrderCount = useRef<number | null>(null);
  const [statistics, setStatistics] =
    useState<Statistics | null>(null);
    const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [riders, setRiders] = useState<Rider[]>([]);
const [assigningOrderId, setAssigningOrderId] =
  useState<string | null>(null);
  const [restaurantOpen, setRestaurantOpen] = useState(true);
const [restaurantLoading, setRestaurantLoading] = useState(true);
const [restaurantUpdating, setRestaurantUpdating] = useState(false);
async function loadRestaurantStatus() {
  try {
    const response = await fetch("/api/restaurant", {
      cache: "no-store",
    });

    const data = await response.json();

    if (response.ok) {
      setRestaurantOpen(data.isOpen);
    }
  } catch (error) {
    console.error("Failed to load restaurant status:", error);
  } finally {
    setRestaurantLoading(false);
  }
}
async function toggleRestaurant() {
  try {
    setRestaurantUpdating(true);

    const response = await fetch("/api/restaurant", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        isOpen: !restaurantOpen,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || "Failed to update restaurant status");
      return;
    }

    setRestaurantOpen(data.isOpen);
  } catch (error) {
    console.error("Failed to update restaurant status:", error);
    alert("Failed to update restaurant status");
  } finally {
    setRestaurantUpdating(false);
  }
}
const [selectedRiderId, setSelectedRiderId] =
  useState("");
const [assigningRider, setAssigningRider] =
  useState(false);
  async function updateOrderStatus(
    orderId: string,
    status: string
  ) {
    try {
      const response = await fetch(
        `/api/admin/orders/${orderId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );
  
      const data = await response.json();
  
      if (!response.ok || !data.success) {
        alert(data.error || "Failed to update order");
        return;
      }
  
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Failed to update order");
    }
  }
  async function assignRider(
    orderId: string
  ) {
    if (!selectedRiderId) {
      alert("Please select a rider");
      return;
    }
  
    try {
      setAssigningRider(true);
  
      const response = await fetch(
        `/api/admin/orders/${orderId}/assign-rider`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            riderId: selectedRiderId,
          }),
        }
      );
  
      const data = await response.json();
  
      if (!response.ok || !data.success) {
        alert(
          data.error ||
            "Failed to assign rider"
        );
        return;
      }
  
      setAssigningOrderId(null);
      setSelectedRiderId("");
  
      window.location.reload();
    } catch (error) {
      console.error(
        "Assign rider error:",
        error
      );
  
      alert("Failed to assign rider");
    } finally {
      setAssigningRider(false);
    }
  }
  async function loadRiders() {
    try {
      const response = await fetch(
        "/api/admin/riders",
        {
          cache: "no-store",
        }
      );
  
      const data = await response.json();
  
      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to load riders"
        );
      }
  
      setRiders(data.riders);
    } catch (error) {
      console.error(
        "Failed to load riders:",
        error
      );
    }
  }
  useEffect(() => {
    async function checkAdmin() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });
  
        const data = await response.json();
  
        if (
          !response.ok ||
          !data.success ||
          !data.user ||
          data.user.role !== "ADMIN"
        ) {
          router.replace("/");
        }
      } catch (error) {
        console.error("Admin authorization check failed:", error);
        router.replace("/");
      }
    }
  
    checkAdmin();
  }, [router]);
  useEffect(() => {
    loadRestaurantStatus();
  }, []);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch(
          "/api/admin/orders",
          {
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          if (response.status === 401) {
            window.location.href =
              "/admin/login";
            return;
          }

          throw new Error(
            data.error ||
              "Failed to load dashboard"
          );
        }

        const newOrders = data.orders;

if (
  previousOrderCount.current !== null &&
  newOrders.length > previousOrderCount.current
) {
  setNewOrderAlert(true);

  setTimeout(() => {
    setNewOrderAlert(false);
  }, 5000);

  try {
    const audio = new Audio("/notification.mp3");
    audio.play().catch(() => {
      // Browser may block autoplay.
    });
  } catch {
    // Ignore audio errors.
  }
}

previousOrderCount.current = newOrders.length;

setOrders(newOrders);
setStatistics(data.statistics);
      } catch (error) {
        console.error(
          "Admin dashboard error:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
    loadRiders();

    const interval = setInterval(() => {
      loadDashboard();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      window.location.href =
        "/admin/login";
    } catch (error) {
      console.error(
        "Admin logout failed:",
        error
      );
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC]">
        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#201A16]/10 border-t-[#A6402A]" />

          <p className="mt-4 text-sm text-[#4A4038]">
            Loading dashboard...
          </p>

        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC] px-5">

        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 text-center">

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            !
          </div>

          <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-semibold">
            Unable to load dashboard
          </h1>

          <p className="mt-2 text-sm text-[#4A4038]">
            {error}
          </p>

          <button
            onClick={() =>
              window.location.reload()
            }
            className="mt-5 rounded-full bg-[#201A16] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A6402A]"
          >
            Try Again
          </button>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">
      {newOrderAlert && (
  <div className="fixed right-4 top-20 z-[100] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-[#A6402A]/20 bg-white p-4 shadow-xl">
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A6402A] text-xl text-white">
        🔔
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          New order received!
        </p>
        <p className="mt-1 text-sm text-[#4A4038]">
          A new customer order has been placed.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setNewOrderAlert(false)}
        className="text-lg text-[#4A4038] hover:text-[#201A16]"
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  </div>
)}

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#201A16]/8 bg-[#FBF6EC]/95 backdrop-blur-md">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

          <Link
            href="/admin"
            className="flex min-w-0 items-center gap-3"
          >

            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#201A16] font-[family-name:var(--font-display)] italic text-[#FBF6EC]">
              A
            </span>

            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-display)] text-lg font-semibold">
              Al Barka Food
              </p>

              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.15em] text-[#A6402A] sm:block">
                Administration
              </p>
            </div>

          </Link>

          <div className="flex items-center gap-2">


          <Link
  href="/admin/products"
  className="rounded-full border border-[#201A16]/10 bg-white px-4 py-2 text-sm font-medium transition hover:border-[#A6402A]/30 hover:text-[#A6402A]"
>
  Items
</Link>
  <Link
    href="/admin/riders"
    className="rounded-full border border-[#201A16]/10 bg-white px-4 py-2 text-sm font-medium transition hover:border-[#A6402A]/30 hover:text-[#A6402A]"
  >
    Riders
  </Link>

  <Link
    href="/"
    className="rounded-full border border-[#201A16]/10 bg-white px-4 py-2 text-sm font-medium transition hover:border-[#A6402A]/30 hover:text-[#A6402A] sm:block"
  >
    Website
  </Link>

  <button
    onClick={handleLogout}
    className="rounded-full bg-[#201A16] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
  >
    Logout
  </button>
</div>

        </div>

      </header>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
  <div
    className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${
      restaurantOpen
        ? "border-green-200 bg-green-50"
        : "border-gray-200 bg-gray-100"
    }`}
  >
    <div className="flex items-center gap-4">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl ${
          restaurantOpen
            ? "bg-green-100 text-green-700"
            : "bg-gray-200 text-gray-500"
        }`}
      >
        {restaurantOpen ? "✓" : "×"}
      </div>

      <div>
        <p className="text-sm font-medium text-[#4A4038]">
          Restaurant Status
        </p>

        <p
          className={`text-lg font-semibold ${
            restaurantOpen
              ? "text-green-700"
              : "text-gray-500"
          }`}
        >
          {restaurantLoading
            ? "Checking..."
            : restaurantOpen
            ? "Open — Accepting Orders"
            : "Closed — Orders Disabled"}
        </p>
      </div>
    </div>

    <button
      type="button"
      onClick={toggleRestaurant}
      disabled={restaurantLoading || restaurantUpdating}
      className={`rounded-full px-5 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
        restaurantOpen
          ? "bg-[#A6402A] hover:bg-[#8F3523]"
          : "bg-[#201A16] hover:bg-[#A6402A]"
      }`}
    >
      {restaurantUpdating
        ? "Updating..."
        : restaurantOpen
        ? "Close Restaurant"
        : "Open Restaurant"}
    </button>
  </div>
</div>

      {/* Main */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

        {/* Heading */}
        <div className="mb-7">

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
            Dashboard
          </p>

          <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

            <div>
              <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold sm:text-4xl">
                Restaurant Overview
              </h1>

              <p className="mt-2 text-sm text-[#4A4038]">
                Monitor your orders and restaurant
                activity.
              </p>
            </div>

            <p className="text-xs text-[#4A4038]">
              {orders.length} recent orders
            </p>

          </div>

        </div>

        {/* Statistics */}
        {statistics && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">

            <StatCard
              label="Total Orders"
              value={statistics.totalOrders}
            />

            <StatCard
              label="Pending"
              value={statistics.pendingOrders}
            />

            <StatCard
              label="Preparing"
              value={statistics.preparingOrders}
            />

            <StatCard
              label="Out for Delivery"
              value={
                statistics.outForDeliveryOrders
              }
            />

            <StatCard
              label="Delivered"
              value={
                statistics.deliveredOrders
              }
            />

            <StatCard
              label="Revenue"
              value={`₹${statistics.revenue.toFixed(0)}`}
              accent
            />

          </div>
        )}

        {/* Orders */}
        <section className="mt-8">

          <div className="mb-4 flex items-center justify-between">

            <div>
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
                Recent Orders
              </h2>

              <p className="mt-1 text-xs text-[#4A4038]">
                Latest orders received by the restaurant.
              </p>
            </div>

          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-[#201A16]/10 bg-white p-10 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBF6EC] text-2xl">
                📦
              </div>

              <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold">
                No orders yet
              </h3>

              <p className="mt-2 text-sm text-[#4A4038]">
                New customer orders will appear here.
              </p>

            </div>
          ) : (

            <div className="space-y-3">

              {orders.map((order) => (

                <article
                  key={order.id}
                  className="rounded-2xl border border-[#201A16]/10 bg-white p-4 sm:p-5"
                >

                  {/* Top */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                    <div className="min-w-0">

                      <div className="flex flex-wrap items-center gap-2">

                        <span className="font-mono text-xs font-semibold text-[#201A16]">
                          #{order.id.slice(-8)}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${statusClass(order.status)}`}
                        >
                          {formatStatus(
                            order.status
                          )}
                        </span>

                      </div>

                      <h3 className="mt-2 font-medium">
                        {order.user.name}
                      </h3>

                      <p className="mt-0.5 break-all text-xs text-[#4A4038]">
                        {order.user.email}
                      </p>

                    </div>

                    <div className="sm:text-right">

                      <p className="text-lg font-semibold">
                        ₹
                        {order.totalAmount.toFixed(0)}
                      </p>

                      <p className="mt-0.5 text-[11px] text-[#4A4038]">
                        {formatDate(
                          order.createdAt
                        )}
                      </p>

                    </div>

                  </div>

                  {/* Details */}
                  <div className="mt-4 grid gap-4 border-t border-[#201A16]/8 pt-4 sm:grid-cols-2 lg:grid-cols-3">

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A6402A]">
                        Items
                      </p>

                      <div className="mt-1.5 space-y-1">

                        {order.items.map(
                          (item) => (
                            <p
                              key={item.id}
                              className="text-sm"
                            >
                              {item.quantity} ×{" "}
                              {item.product.name}
                            </p>
                          )
                        )}

                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A6402A]">
                        Delivery Address
                      </p>

                      <p className="mt-1.5 text-sm leading-relaxed text-[#4A4038]">
                        {order.address.addressLine}
                        <br />
                        {order.address.city}{" "}
                        —{" "}
                        {order.address.pincode}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A6402A]">
                        Payment
                      </p>

                      <p className="mt-1.5 text-sm">
                        Cash on Delivery
                      </p>

                      <p className="mt-1 text-xs text-[#4A4038]">
                        {order.paymentStatus}
                      </p>

                    </div>

                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">

  {order.status === "PLACED" && (
    <>
      <button
        onClick={() =>
          updateOrderStatus(
            order.id,
            "ACCEPTED"
          )
        }
        className="rounded-full bg-green-600 px-4 py-2 text-xs font-semibold text-white"
      >
        Accept Order
      </button>

      <button
        onClick={() =>
          updateOrderStatus(
            order.id,
            "CANCELLED"
          )
        }
        className="rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white"
      >
        Cancel
      </button>
    </>
  )}

  {order.status === "ACCEPTED" && (
    <button
      onClick={() =>
        updateOrderStatus(
          order.id,
          "PREPARING"
        )
      }
      className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
    >
      Start Preparing
    </button>
  )}

  {order.status === "PREPARING" && (
    <button
      onClick={() =>
        updateOrderStatus(
          order.id,
          "READY"
        )
      }
      className="rounded-full bg-purple-600 px-4 py-2 text-xs font-semibold text-white"
    >
      Mark Ready
    </button>
  )}

{order.status === "READY" && (
  <div className="w-full">

    {assigningOrderId === order.id ? (
      <div className="rounded-2xl border border-[#201A16]/10 bg-[#FBF6EC] p-4">

        <p className="text-sm font-semibold">
          Select Rider
        </p>

        {riders.length === 0 ? (
          <p className="mt-2 text-xs text-[#4A4038]">
            No active riders available.
          </p>
        ) : (
          <div className="mt-3 space-y-2">

            {riders.map((rider) => (
              <label
                key={rider.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                  selectedRiderId === rider.id
                    ? "border-[#A6402A] bg-white"
                    : "border-[#201A16]/10 bg-white"
                }`}
              >

                <input
                  type="radio"
                  name={`rider-${order.id}`}
                  value={rider.id}
                  checked={
                    selectedRiderId === rider.id
                  }
                  onChange={(event) =>
                    setSelectedRiderId(
                      event.target.value
                    )
                  }
                  className="accent-[#A6402A]"
                />

                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {rider.name}
                  </p>

                  <p className="text-xs text-[#4A4038]">
                    {rider.phone ||
                      rider.email}
                  </p>
                </div>

              </label>
            ))}

          </div>
        )}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">

          <button
            disabled={
              assigningRider ||
              !selectedRiderId
            }
            onClick={() =>
              assignRider(order.id)
            }
            className="min-h-10 flex-1 rounded-full bg-[#201A16] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {assigningRider
              ? "Assigning..."
              : "Assign Rider"}
          </button>

          <button
            disabled={assigningRider}
            onClick={() => {
              setAssigningOrderId(null);
              setSelectedRiderId("");
            }}
            className="min-h-10 rounded-full border border-[#201A16]/10 bg-white px-4 py-2 text-xs font-semibold text-[#201A16]"
          >
            Cancel
          </button>

        </div>

      </div>
    ) : (
      <button
        onClick={() => {
          setAssigningOrderId(order.id);
          setSelectedRiderId("");
        }}
        className="rounded-full bg-orange-600 px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
      >
        Assign Rider
      </button>
    )}

  </div>
)}

  {order.status === "RIDER_ASSIGNED" && (
    <button
      onClick={() =>
        updateOrderStatus(
          order.id,
          "RIDER_ACCEPTED"
        )
      }
      className="rounded-full bg-orange-600 px-4 py-2 text-xs font-semibold text-white"
    >
      Rider Accepted
    </button>
  )}

  {order.status === "RIDER_ACCEPTED" && (
    <button
      onClick={() =>
        updateOrderStatus(
          order.id,
          "OUT_FOR_DELIVERY"
        )
      }
      className="rounded-full bg-orange-600 px-4 py-2 text-xs font-semibold text-white"
    >
      Out For Delivery
    </button>
  )}

  {order.status === "OUT_FOR_DELIVERY" && (
    <button
      onClick={() =>
        updateOrderStatus(
          order.id,
          "DELIVERED"
        )
      }
      className="rounded-full bg-green-600 px-4 py-2 text-xs font-semibold text-white"
    >
      Mark Delivered
    </button>
  )}

</div>

                  {/* Rider */}
                  {order.delivery?.rider && (
                    <div className="mt-4 rounded-xl bg-[#FBF6EC] px-4 py-3">

                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A6402A]">
                        Assigned Rider
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        {order.delivery.rider.name}
                      </p>

                      {order.delivery.rider.phone && (
                        <p className="text-xs text-[#4A4038]">
                          {order.delivery.rider.phone}
                        </p>
                      )}

                    </div>
                  )}

                </article>

              ))}

            </div>

          )}

        </section>

      </section>

    </main>
  );
}

function StatCard({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 ${
        accent
          ? "border-[#A6402A]/20 bg-[#A6402A]"
          : "border-[#201A16]/10 bg-white"
      }`}
    >

      <p
        className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${
          accent
            ? "text-white/70"
            : "text-[#4A4038]"
        }`}
      >
        {label}
      </p>

      <p
        className={`mt-2 break-words font-[family-name:var(--font-display)] text-2xl font-semibold sm:text-3xl ${
          accent
            ? "text-white"
            : "text-[#201A16]"
        }`}
      >
        {value}
      </p>

    </div>
  );
}