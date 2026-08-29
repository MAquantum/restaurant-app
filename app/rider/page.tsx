"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type DeliveryStatus =
  | "RIDER_ASSIGNED"
  | "RIDER_ACCEPTED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED";

type Delivery = {
  id: string;
  status: DeliveryStatus;
  assignedAt: string | null;
  acceptedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  cashCollected: boolean;

  order: {
    id: string;
    subtotal: number;
    deliveryCharge: number;
    totalAmount: number;
    paymentMethod: string;
    paymentStatus: string;

    user: {
      name: string;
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
  };
};

function formatStatus(status: DeliveryStatus) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function statusClass(status: DeliveryStatus) {
  switch (status) {
    case "RIDER_ASSIGNED":
      return "bg-amber-50 text-amber-700";

    case "RIDER_ACCEPTED":
      return "bg-blue-50 text-blue-700";

    case "OUT_FOR_DELIVERY":
      return "bg-orange-50 text-orange-700";

    case "DELIVERED":
      return "bg-green-50 text-green-700";

    default:
      return "bg-gray-50 text-gray-700";
  }
}

export default function RiderPage() {
    const router = useRouter();
  const [deliveries, setDeliveries] =
    useState<Delivery[]>([]);
    

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);
    const [newDeliveryAlert, setNewDeliveryAlert] =
  useState(false);

const previousDeliveryIds = useRef<Set<string> | null>(
  null
);
    useEffect(() => {
        async function checkRider() {
          try {
            const response = await fetch("/api/auth/me", {
              cache: "no-store",
            });
      
            const data = await response.json();
      
            if (
              !response.ok ||
              !data.success ||
              !data.user ||
              data.user.role !== "RIDER"
            ) {
              router.replace("/");
            }
          } catch (error) {
            console.error("Rider authorization check failed:", error);
            router.replace("/");
          }
        }
      
        checkRider();
      }, [router]);

      useEffect(() => {
        loadDeliveries(true);
      
        const interval = setInterval(() => {
          loadDeliveries(false);
        }, 5000);
      
        return () => clearInterval(interval);
      }, []);

      async function loadDeliveries(showLoading = false) {
        try {
          if (showLoading) {
            setLoading(true);
          }
      
          setError("");

      const response = await fetch(
        "/api/rider/deliveries",
        {
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (
          response.status === 401 ||
          response.status === 403
        ) {
          window.location.href =
            "/rider/login";

          return;
        }

        throw new Error(
          data.error ||
            "Failed to load deliveries"
        );
      }

      const newDeliveries: Delivery[] =
  data.deliveries;

if (previousDeliveryIds.current !== null) {
  const hasNewDelivery = newDeliveries.some(
    (delivery) =>
      !previousDeliveryIds.current!.has(delivery.id) &&
      delivery.status === "RIDER_ASSIGNED"
  );

  if (hasNewDelivery) {
    setNewDeliveryAlert(true);

    setTimeout(() => {
      setNewDeliveryAlert(false);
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
}

previousDeliveryIds.current = new Set(
  newDeliveries.map((delivery) => delivery.id)
);

setDeliveries(newDeliveries);
    } catch (error) {
      console.error(
        "Rider dashboard error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load deliveries"
      );
    } finally {
      setLoading(false);
    }
  }

  async function updateDelivery(
    deliveryId: string,
    status: DeliveryStatus,
    cashCollected?: boolean
  ) {
    try {
      setUpdatingId(deliveryId);

      const response = await fetch(
        `/api/rider/deliveries/${deliveryId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
            cashCollected,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(
          data.error ||
            "Failed to update delivery"
        );

        return;
      }

      await loadDeliveries();
    } catch (error) {
      console.error(
        "Delivery update error:",
        error
      );

      alert(
        "Failed to update delivery"
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      window.location.href =
        "/rider/login";
    } catch (error) {
      console.error(
        "Rider logout failed:",
        error
      );
    }
  }

  const activeDeliveries =
    deliveries.filter(
      (delivery) =>
        delivery.status !== "DELIVERED"
    );

  const completedDeliveries =
    deliveries.filter(
      (delivery) =>
        delivery.status === "DELIVERED"
    );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC]">
        
        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#201A16]/10 border-t-[#A6402A]" />

          <p className="mt-4 text-sm text-[#4A4038]">
            Loading deliveries...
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
            Unable to load deliveries
          </h1>

          <p className="mt-2 text-sm text-[#4A4038]">
            {error}
          </p>

          <button
            onClick={() => loadDeliveries(false)}
            className="mt-5 rounded-full bg-[#201A16] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
          >
            Try Again
          </button>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">
      {newDeliveryAlert && (
  <div className="fixed right-4 top-20 z-[100] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-[#A6402A]/20 bg-white p-4 shadow-xl">
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A6402A] text-xl text-white">
        🔔
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          New delivery assigned!
        </p>

        <p className="mt-1 text-sm text-[#4A4038]">
          You have a new order waiting for you.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setNewDeliveryAlert(false)}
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

        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

          <Link
            href="/rider"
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
                Rider Portal
              </p>

            </div>

          </Link>

          <div className="flex items-center gap-2">
  <Link
    href="/"
    className="rounded-full border border-[#201A16]/10 bg-white px-4 py-2 text-sm font-medium transition hover:border-[#A6402A]/30 hover:text-[#A6402A]"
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

      {/* Main */}
      <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

        {/* Heading */}
        <div className="mb-7">

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
            Rider Dashboard
          </p>

          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold sm:text-4xl">
            Your Deliveries
          </h1>

          <p className="mt-2 text-sm text-[#4A4038]">
            Manage your assigned orders and delivery
            status.
          </p>

        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

          <div className="rounded-2xl border border-[#201A16]/10 bg-white p-4 sm:p-5">

            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#4A4038]">
              Active
            </p>

            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">
              {activeDeliveries.length}
            </p>

          </div>

          <div className="rounded-2xl border border-[#201A16]/10 bg-white p-4 sm:p-5">

            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#4A4038]">
              Completed
            </p>

            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">
              {completedDeliveries.length}
            </p>

          </div>

          <div className="col-span-2 rounded-2xl border border-[#A6402A]/20 bg-[#A6402A] p-4 text-white sm:col-span-1 sm:p-5">

            <p className="text-[10px] font-semibold uppercase tracking-wide text-white/70">
              Total Deliveries
            </p>

            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">
              {deliveries.length}
            </p>

          </div>

        </div>

        {/* Active */}
        <section className="mt-8">

          <div className="mb-4">

            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
              Active Deliveries
            </h2>

            <p className="mt-1 text-xs text-[#4A4038]">
              Orders currently assigned to you.
            </p>

          </div>

          {activeDeliveries.length === 0 ? (
            <div className="rounded-2xl border border-[#201A16]/10 bg-white p-10 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBF6EC] text-2xl">
                🚴
              </div>

              <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold">
                No active deliveries
              </h3>

              <p className="mt-2 text-sm text-[#4A4038]">
                New assigned deliveries will appear here.
              </p>

            </div>
          ) : (

            <div className="space-y-4">

              {activeDeliveries.map(
                (delivery) => (

                  <DeliveryCard
                    key={delivery.id}
                    delivery={delivery}
                    updating={
                      updatingId ===
                      delivery.id
                    }
                    onUpdate={
                      updateDelivery
                    }
                  />

                )
              )}

            </div>

          )}

        </section>

        {/* Completed */}
        {completedDeliveries.length > 0 && (
          <section className="mt-10">

            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
              Completed Deliveries
            </h2>

            <div className="mt-4 space-y-3">

              {completedDeliveries.map(
                (delivery) => (

                  <div
                    key={delivery.id}
                    className="rounded-2xl border border-[#201A16]/10 bg-white p-4 sm:p-5"
                  >

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                      <div>

                        <div className="flex flex-wrap items-center gap-2">

                          <span className="font-mono text-xs font-semibold">
                            #{delivery.order.id.slice(-8)}
                          </span>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${statusClass(
                              delivery.status
                            )}`}
                          >
                            Delivered
                          </span>

                        </div>

                        <p className="mt-2 text-sm font-medium">
                          {delivery.order.user.name}
                        </p>

                      </div>

                      <p className="text-lg font-semibold sm:text-right">
                        ₹
                        {delivery.order.totalAmount.toFixed(
                          0
                        )}
                      </p>

                    </div>

                  </div>

                )
              )}

            </div>

          </section>
        )}

      </section>

    </main>
  );
}

function DeliveryCard({
  delivery,
  updating,
  onUpdate,
}: {
  delivery: Delivery;
  updating: boolean;
  onUpdate: (
    deliveryId: string,
    status: DeliveryStatus,
    cashCollected?: boolean
  ) => void;
}) {
  const {
    order,
  } = delivery;

  return (
    <article className="rounded-2xl border border-[#201A16]/10 bg-white p-4 sm:p-6">

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

        <div>

          <div className="flex flex-wrap items-center gap-2">

            <span className="font-mono text-xs font-semibold">
              #{order.id.slice(-8)}
            </span>

            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${statusClass(
                delivery.status
              )}`}
            >
              {formatStatus(
                delivery.status
              )}
            </span>

          </div>

          <h3 className="mt-2 text-lg font-semibold">
            {order.user.name}
          </h3>

          {order.user.phone && (
            <a
              href={`tel:${order.user.phone}`}
              className="mt-1 inline-block text-sm text-[#A6402A] hover:underline"
            >
              {order.user.phone}
            </a>
          )}

        </div>

        <div className="sm:text-right">

          <p className="text-xl font-semibold">
            ₹{order.totalAmount.toFixed(0)}
          </p>

          <p className="mt-1 text-xs text-[#4A4038]">
            Cash on Delivery
          </p>

        </div>

      </div>

      {/* Items */}
      <div className="mt-5 border-t border-[#201A16]/8 pt-4">

        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A6402A]">
          Order Items
        </p>

        <div className="mt-2 space-y-1">

          {order.items.map((item) => (
            <p
              key={item.id}
              className="text-sm"
            >
              {item.quantity} ×{" "}
              {item.product.name}
            </p>
          ))}

        </div>

      </div>

      {/* Address */}
      <div className="mt-5 border-t border-[#201A16]/8 pt-4">

        <div className="flex items-start justify-between gap-4">

          <div>

            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A6402A]">
              Delivery Address
            </p>

            <p className="mt-2 text-sm leading-relaxed text-[#4A4038]">
              {order.address.name}
              <br />
              {order.address.addressLine}
              <br />
              {order.address.city} —{" "}
              {order.address.pincode}
            </p>

            {order.address.landmark && (
              <p className="mt-1 text-xs text-[#4A4038]">
                Landmark:{" "}
                {order.address.landmark}
              </p>
            )}

          </div>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${order.address.addressLine}, ${order.address.city}, ${order.address.pincode}`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 rounded-full border border-[#201A16]/10 bg-[#FBF6EC] px-3 py-2 text-xs font-semibold transition hover:border-[#A6402A]/30 hover:text-[#A6402A]"
          >
            Maps
          </a>

        </div>

      </div>

      {/* Payment */}
      <div className="mt-5 rounded-xl bg-[#FBF6EC] p-4">

        <div className="flex items-center justify-between gap-4">

          <div>

            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A6402A]">
              Payment
            </p>

            <p className="mt-1 text-sm font-medium">
              Cash on Delivery
            </p>

          </div>

          <span
            className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
              delivery.cashCollected
                ? "bg-green-50 text-green-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {delivery.cashCollected
              ? "Cash Collected"
              : "Cash Pending"}
          </span>

        </div>

      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">

        {delivery.status ===
          "RIDER_ASSIGNED" && (
          <button
            disabled={updating}
            onClick={() =>
              onUpdate(
                delivery.id,
                "RIDER_ACCEPTED"
              )
            }
            className="min-h-11 flex-1 rounded-xl bg-[#201A16] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updating
              ? "Updating..."
              : "Accept Delivery"}
          </button>
        )}

        {delivery.status ===
          "RIDER_ACCEPTED" && (
          <button
            disabled={updating}
            onClick={() =>
              onUpdate(
                delivery.id,
                "OUT_FOR_DELIVERY"
              )
            }
            className="min-h-11 flex-1 rounded-xl bg-[#201A16] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updating
              ? "Updating..."
              : "Start Delivery"}
          </button>
        )}

        {delivery.status ===
          "OUT_FOR_DELIVERY" && (
          <>
            <button
              disabled={
                updating ||
                delivery.cashCollected
              }
              onClick={() =>
                onUpdate(
                  delivery.id,
                  "DELIVERED",
                  true
                )
              }
              className="min-h-11 flex-1 rounded-xl bg-[#5C6B4C] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updating
                ? "Updating..."
                : "Collect Cash & Mark Delivered"}
            </button>
          </>
        )}

      </div>

    </article>
  );
}