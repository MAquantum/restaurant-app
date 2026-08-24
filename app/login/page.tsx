"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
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
  
        if (data.success && data.user) {
          router.replace("/");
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

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/customer-login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Invalid email or password"
        );
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC] px-5 py-10 text-[#201A16]">

      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="mb-8 text-center">

          <Link
            href="/"
            className="font-serif text-3xl font-semibold"
          >
            Al Barka Food
          </Link>

          <p className="mt-3 text-sm text-[#4A4038]">
            Welcome back. Let&apos;s get something delicious.
          </p>

        </div>

        {/* Login Card */}
        <div className="rounded-3xl border border-[#201A16]/10 bg-white p-7 shadow-sm sm:p-8">

          <h1 className="font-serif text-2xl font-semibold">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-[#4A4038]">
            Log in to your account to continue.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-5"
          >

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[#201A16]/10 px-4 py-3 outline-none transition focus:border-[#A6402A]"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-semibold">
                  Password
                </label>

                <Link
  href="/forgot-password"
  className="text-xs text-[#4A4038] transition hover:text-[#A6402A]"
>
  Forgot password?
</Link>
              </div>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-[#201A16]/10 px-4 py-3 outline-none transition focus:border-[#A6402A]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#201A16] px-5 py-3.5 font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Signing In..."
                : "Sign In"}
            </button>

          </form>

          <div className="mt-6 border-t border-[#201A16]/10 pt-6 text-center">

            <p className="text-sm text-[#4A4038]">
              Don&apos;t have an account?
            </p>

            <Link
              href="/signup"
              className="mt-1 inline-block text-sm font-semibold text-[#A6402A] hover:underline"
            >
              Create an account
            </Link>

          </div>

        </div>

        <p className="mt-6 text-center text-xs text-[#4A4038]">
          <Link
            href="/"
            className="hover:text-[#A6402A]"
          >
            ← Back to Al Barka Foods
          </Link>
        </p>

      </div>

    </main>
  );
}