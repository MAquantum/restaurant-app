"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  useEffect(() => {
    async function checkCurrentUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });
  
        if (!response.ok) {
          return;
        }
  
        const data = await response.json();
  
        if (
          data.success &&
          data.user?.role === "ADMIN"
        ) {
          router.replace("/admin");
        }
      } catch (error) {
        console.error(
          "Failed to check current user:",
          error
        );
      }
    }
  
    checkCurrentUser();
  }, [router]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Login failed");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (error) {
      console.error(error);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">
      <div className="flex min-h-screen">

        {/* Left side */}
        <div className="hidden w-1/2 items-center justify-center bg-[#201A16] p-12 lg:flex">
          <div className="max-w-md text-[#FBF6EC]">

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#D98B6B]">
              Al Barka Food
            </p>

            <h1 className="mt-5 font-serif text-5xl font-semibold leading-tight">
              Welcome back,
              <br />
              Admin.
            </h1>

            <p className="mt-6 leading-relaxed text-[#FBF6EC]/60">
              Manage your menu, orders, riders and restaurant
              operations from one place.
            </p>

          </div>
        </div>

        {/* Login side */}
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">

            <Link
              href="/"
              className="text-sm font-medium text-[#4A4038] transition hover:text-[#A6402A]"
            >
              ← Back to website
            </Link>

            <div className="mt-10">

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A6402A]">
                Administration
              </p>

              <h2 className="mt-3 font-serif text-4xl font-semibold">
                Admin Login
              </h2>

              <p className="mt-3 text-sm text-[#4A4038]">
                Sign in to manage Al Barka Food.
              </p>

            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >

              {/* Email */}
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
                  placeholder="admin@AlBarkaFood.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-[#201A16]/15 bg-white px-4 py-3.5 outline-none transition placeholder:text-[#4A4038]/40 focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-[#201A16]/15 bg-white px-4 py-3.5 pr-20 outline-none transition placeholder:text-[#4A4038]/40 focus:border-[#A6402A] focus:ring-2 focus:ring-[#A6402A]/10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-[#4A4038] hover:text-[#A6402A]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Login */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#201A16] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>

            </form>

            <p className="mt-8 text-center text-xs text-[#4A4038]/60">
              Authorized restaurant administrators only.
            </p>

          </div>
        </div>

      </div>
    </main>
  );
}