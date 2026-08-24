"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must be at least 8 characters."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/signup",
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
        throw new Error(
          data.error || "Failed to create account"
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
            Create your account and start ordering.
          </p>

        </div>

        {/* Card */}
        <div className="rounded-3xl border border-[#201A16]/10 bg-white p-7 shadow-sm sm:p-8">

          <h1 className="font-serif text-2xl font-semibold">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-[#4A4038]">
            Join Al Barka Food today.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-4"
          >

            {/* Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Mohammad Amaan"
                required
                className="w-full rounded-xl border border-[#201A16]/10 px-4 py-3 outline-none transition focus:border-[#A6402A]"
              />
            </div>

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
                required
                className="w-full rounded-xl border border-[#201A16]/10 px-4 py-3 outline-none transition focus:border-[#A6402A]"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Phone
                <span className="ml-1 font-normal text-[#4A4038]">
                  (optional)
                </span>
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(event) =>
                  setPhone(event.target.value)
                }
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-[#201A16]/10 px-4 py-3 outline-none transition focus:border-[#A6402A]"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Minimum 8 characters"
                required
                className="w-full rounded-xl border border-[#201A16]/10 px-4 py-3 outline-none transition focus:border-[#A6402A]"
              />
            </div>

            {/* Confirm password */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Confirm Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value
                  )
                }
                placeholder="Enter password again"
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
                ? "Creating Account..."
                : "Create Account"}
            </button>

          </form>

          <div className="mt-6 border-t border-[#201A16]/10 pt-6 text-center">

            <p className="text-sm text-[#4A4038]">
              Already have an account?
            </p>

            <Link
              href="/login"
              className="mt-1 inline-block text-sm font-semibold text-[#A6402A] hover:underline"
            >
              Log in
            </Link>

          </div>

        </div>

        <p className="mt-6 text-center text-xs text-[#4A4038]">
          <Link
            href="/"
            className="hover:text-[#A6402A]"
          >
            ← Back to Al Barka Food 
          </Link>
        </p>

      </div>

    </main>
  );
}