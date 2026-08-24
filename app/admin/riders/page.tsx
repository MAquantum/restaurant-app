"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

type Rider = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  isActive: boolean;
};

export default function RidersPage() {
  const [riders, setRiders] = useState<Rider[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    loadRiders();
  }, []);

  async function loadRiders() {
    try {
      setLoading(true);

      const response = await fetch("/api/admin/riders", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to load riders"
        );
      }

      setRiders(data.riders);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load riders"
      );
    } finally {
      setLoading(false);
    }
  }
  async function handleRemoveRider(riderId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this rider?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        "/api/admin/riders",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            riderId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(
          data.error || "Failed to remove rider"
        );
        return;
      }

      await loadRiders();
    } catch (error) {
      console.error(
        "Remove rider error:",
        error
      );
      alert("Failed to remove rider");
    }
  }

  async function handleCreateRider(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setCreating(true);

    try {
      const response = await fetch(
        "/api/admin/riders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            phone,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.error || "Failed to create rider"
        );
        return;
      }

      setRiders((prev) => [
        data.rider,
        ...prev,
      ]);

      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setShowForm(false);
    } catch (error) {
      console.error(error);

      setError(
        "Unable to connect to the server."
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#201A16]/8 bg-[#FBF6EC]/95 backdrop-blur-md">

        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

          <div className="flex min-w-0 items-center gap-3">

            <Link
              href="/admin"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#201A16] font-[family-name:var(--font-display)] italic text-[#FBF6EC]"
            >
              A
            </Link>

            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-display)] text-lg font-semibold">
                Rider Management
              </p>

              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.15em] text-[#A6402A] sm:block">
              Al Barka Food Admin
              </p>
            </div>

          </div>

          <Link
            href="/admin"
            className="rounded-full border border-[#201A16]/10 bg-white px-4 py-2 text-xs font-semibold transition hover:border-[#A6402A]/30 hover:text-[#A6402A]"
          >
            ← Admin
          </Link>

        </div>

      </header>

      {/* Content */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
              Delivery Team
            </p>

            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold sm:text-4xl">
              Riders
            </h1>

            <p className="mt-2 text-sm text-[#4A4038]">
              Create and manage restaurant delivery riders.
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm((value) => !value);
              setError("");
            }}
            className="rounded-full bg-[#201A16] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A]"
          >
            {showForm ? "Close Form" : "+ Add Rider"}
          </button>

        </div>

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Create Rider */}
        {showForm && (
          <div className="mt-6 rounded-2xl border border-[#201A16]/10 bg-white p-5 sm:p-7">

            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
              Create Rider Account
            </h2>

            <p className="mt-1 text-xs text-[#4A4038]">
              The password will be securely hashed before being stored.
            </p>

            <form
              onSubmit={handleCreateRider}
              className="mt-6 grid gap-5 sm:grid-cols-2"
            >

              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium"
                >
                  Full Name
                </label>

                <input
                  id="name"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Al Barka Food Rider"
                  required
                  className="w-full rounded-xl border border-[#201A16]/15 bg-[#FBF6EC] px-4 py-3 outline-none transition focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium"
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="rider@AlBarkaFood.com"
                  required
                  className="w-full rounded-xl border border-[#201A16]/15 bg-[#FBF6EC] px-4 py-3 outline-none transition focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium"
                >
                  Phone
                </label>

                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-[#201A16]/15 bg-[#FBF6EC] px-4 py-3 outline-none transition focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-[#201A16]/15 bg-[#FBF6EC] px-4 py-3 outline-none transition focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

              <div className="sm:col-span-2">

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-xl bg-[#201A16] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {creating
                    ? "Creating Rider..."
                    : "Create Rider"}
                </button>

              </div>

            </form>

          </div>
        )}

        {/* Riders */}
        <div className="mt-8">

          {loading ? (
            <div className="rounded-2xl border border-[#201A16]/10 bg-white p-10 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#201A16]/10 border-t-[#A6402A]" />

              <p className="mt-4 text-sm text-[#4A4038]">
                Loading riders...
              </p>
            </div>
          ) : riders.length === 0 ? (
            <div className="rounded-2xl border border-[#201A16]/10 bg-white p-10 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FBF6EC] text-2xl">
                🚴
              </div>

              <h2 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold">
                No riders yet
              </h2>

              <p className="mt-2 text-sm text-[#4A4038]">
                Create your first rider account.
              </p>

            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {riders.map((rider) => (
                <div
                  key={rider.id}
                  className="rounded-2xl border border-[#201A16]/10 bg-white p-5"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="flex min-w-0 items-center gap-3">

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#201A16] font-semibold text-white">
                        {rider.name
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">

                        <h3 className="truncate font-semibold">
                          {rider.name}
                        </h3>

                        <p className="truncate text-xs text-[#4A4038]">
                          {rider.email}
                        </p>

                      </div>

                    </div>
                    <button
  type="button"
  onClick={() =>
    handleRemoveRider(rider.id)
  }
  className="shrink-0 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
>
  Remove
</button>

                    

                  </div>

                  <div className="mt-5 border-t border-[#201A16]/8 pt-4">

                    <p className="text-xs text-[#4A4038]">
                      Phone
                    </p>

                    <p className="mt-1 text-sm font-medium">
                      {rider.phone || "Not provided"}
                    </p>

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