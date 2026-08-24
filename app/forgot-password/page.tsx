"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Something went wrong"
        );
      }

      setMessage(
        "If an account exists with this email, a password reset link has been generated."
      );

      setEmail("");

      if (data.resetUrl) {
        console.log(
          "Password reset URL:",
          data.resetUrl
        );
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FBF6EC] px-5 py-10 text-[#201A16]">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="font-serif text-3xl font-semibold"
          >
            Al Barka Food
          </Link>

          <p className="mt-3 text-sm text-[#4A4038]">
            Reset your password and get back to ordering.
          </p>
        </div>

        <div className="rounded-3xl border border-[#201A16]/10 bg-white p-7 shadow-sm sm:p-8">
          <h1 className="font-serif text-2xl font-semibold">
            Forgot Password?
          </h1>

          <p className="mt-2 text-sm text-[#4A4038]">
            Enter your email address and we&apos;ll help
            you reset your password.
          </p>

          {message && (
            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-5"
          >
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold"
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
                placeholder="you@example.com"
                autoComplete="email"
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
                ? "Sending..."
                : "Send Reset Link"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#201A16]/10 pt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-semibold text-[#A6402A] hover:underline"
            >
              ← Back to Login
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}