
"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, Leaf, Mail } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    // Password reset API will be connected during backend integration.
    setSubmitted(true);
    toast.success("Password reset request submitted.");
  };

  return (
    <section className="min-h-[75vh] bg-[#F8FAF7] px-4 py-12 sm:px-6 lg:py-20">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-green-950/5 lg:grid-cols-2">
        <div className="relative hidden min-h-[480px] flex-col justify-between overflow-hidden bg-[#174C3C] p-10 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border border-white/10" />

          <Link href="/" className="relative z-10 flex items-center gap-2">
            <Leaf size={28} />
            <span className="text-2xl font-bold">GreenBasket</span>
          </Link>

          <div className="relative z-10">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
              <KeyRound size={32} />
            </div>
            <h1 className="mb-4 text-4xl font-bold leading-tight">
              Forgot your password?
            </h1>
            <p className="max-w-sm text-base leading-7 text-green-50/80">
              Don&apos;t worry. It happens to everyone. Follow a few simple
              steps to regain access to your fresh shopping experience.
            </p>
          </div>

          <p className="relative z-10 text-sm text-green-50/60">
            Fresh food. Better living. Everyday.
          </p>
        </div>

        <div className="flex items-center justify-center px-6 py-12 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">
            <Link
              href="/login"
              className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#174C3C]"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            {submitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-[#174C3C]">
                  <CheckCircle2 size={34} />
                </div>
                <h2 className="mb-3 text-3xl font-bold text-gray-900">
                  Check Your Email
                </h2>
                <p className="mb-6 text-sm leading-6 text-gray-500">
                  If an account exists for{" "}
                  <span className="font-semibold text-gray-800">{email}</span>,
                  password reset instructions will be sent there once the
                  backend integration is complete.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="text-sm font-semibold text-[#174C3C] hover:underline"
                >
                  Try another email
                </button>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-[#174C3C]">
                    <Mail size={24} />
                  </div>
                  <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#3B8063]">
                    Account Recovery
                  </p>
                  <h2 className="mb-3 text-3xl font-bold text-gray-900 sm:text-4xl">
                    Reset Password
                  </h2>
                  <p className="text-sm leading-6 text-gray-500">
                    Enter the email address associated with your account.
                    We&apos;ll help you get back in.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#3B8063] focus:bg-white focus:ring-4 focus:ring-green-50"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center rounded-xl bg-[#174C3C] px-4 text-sm font-semibold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#10392D] active:scale-[0.98]"
                  >
                    Send Reset Instructions
                  </button>
                </form>

                <p className="mt-8 text-center text-sm text-gray-500">
                  Remember your password?{" "}
                  <Link
                    href="/login"
                    className="font-bold text-[#174C3C] hover:underline"
                  >
                    Sign In
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
