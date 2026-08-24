"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";

function ResetPasswordPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (!token) {
      setError("Invalid or missing reset token.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must be at least 8 characters long."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to reset password"
        );
      }

      setSuccess(true);

      setTimeout(() => {
        router.push("/login");
      }, 2000);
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
            Create a new password for your account.
          </p>
        </div>

        <div className="rounded-3xl border border-[#201A16]/10 bg-white p-7 shadow-sm sm:p-8">
          <h1 className="font-serif text-2xl font-semibold">
            Reset Password
          </h1>

          <p className="mt-2 text-sm text-[#4A4038]">
            Enter your new password below.
          </p>

          {success && (
            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              Password reset successfully. Redirecting
              to login...
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {!success && (
            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-5"
            >
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold"
                >
                  New Password
                </label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className="w-full rounded-xl border border-[#201A16]/10 px-4 py-3 outline-none transition focus:border-[#A6402A]"
                />
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold"
                >
                  Confirm Password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className="w-full rounded-xl border border-[#201A16]/10 px-4 py-3 outline-none transition focus:border-[#A6402A]"
                />
              </div>

              <p className="text-xs text-[#4A4038]">
                Password must contain at least 8 characters.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#201A16] px-5 py-3.5 font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Resetting..."
                  : "Reset Password"}
              </button>
            </form>
          )}

          {!success && (
            <div className="mt-6 border-t border-[#201A16]/10 pt-6 text-center">
              <Link
                href="/login"
                className="text-sm font-semibold text-[#A6402A] hover:underline"
              >
                ← Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
    return (
      <Suspense
        fallback={
          <main className="flex min-h-screen items-center justify-center">
            <div className="text-sm">
              Loading...
            </div>
          </main>
        }
      >
        <ResetPasswordPageContent />
      </Suspense>
    );
  }