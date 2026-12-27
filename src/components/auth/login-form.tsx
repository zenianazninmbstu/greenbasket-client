
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBasket,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

export default function LoginForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Please enter your email and password.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("greenbasket-token", data.token);
      localStorage.setItem("greenbasket-user", JSON.stringify(data.user));

     toast.success("Login successful!");

const userRole = data.user.role;

if (userRole === "admin") {
  window.location.href = "/dashboard/admin";
} else if (userRole === "store_manager") {
  window.location.href = "/dashboard/manager";
} else {
  window.location.href = "/dashboard/customer";
}
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential: string) => {
    setIsGoogleLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ credential }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Google login failed");
      }

      localStorage.setItem("greenbasket-token", data.token);
      localStorage.setItem("greenbasket-user", JSON.stringify(data.user));

     toast.success("Google login successful!");

const userRole = data.user.role;

if (userRole === "admin") {
  window.location.href = "/dashboard/admin";
} else if (userRole === "store_manager") {
  window.location.href = "/dashboard/manager";
} else {
  window.location.href = "/dashboard/customer";
}


    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Google authentication failed"
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-[#F8FAF7] px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-green-900/10 lg:grid-cols-2">

        {/* Left Information Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#173F2D] p-10 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-green-400/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-lime-300/10 blur-3xl" />

          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D8F36A] text-green-950">
                <ShoppingBasket size={27} />
              </div>
              <span className="text-2xl font-extrabold">GreenBasket</span>
            </Link>

            <div className="mt-24">
              <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold tracking-widest text-green-100">
                FRESHNESS DELIVERED
              </span>

              <h2 className="mt-7 text-4xl font-extrabold leading-tight">
                Welcome Back!
                <br />
                Freshness Awaits You.
              </h2>

              <p className="mt-5 max-w-sm text-base leading-8 text-green-100/80">
                Your favorite groceries are just a few clicks away. Sign in
                and enjoy convenient grocery shopping.
              </p>
            </div>
          </div>

          <p className="relative z-10 text-sm text-green-100/60">
            Fresh food. Better living. Everyday.
          </p>
        </div>

        {/* Login Form */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">

            <div className="mb-8 lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white">
                  <ShoppingBasket size={23} />
                </div>
                <span className="text-xl font-extrabold text-green-800">
                  GreenBasket
                </span>
              </Link>
            </div>

            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-green-600">
                Welcome Back
              </p>

              <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Sign In
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Enter your credentials to access your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-gray-700"
                  >
                    Password
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-green-700 transition hover:text-green-900"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-green-700"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center gap-2">
                <input
                  id="remember"
                  type="checkbox"
                  className="h-4 w-4 accent-green-700"
                />
                <label htmlFor="remember" className="text-sm text-gray-600">
                  Remember me
                </label>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading || isGoogleLoading}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-sm font-bold text-white shadow-lg shadow-green-700/20 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Please wait..." : "Sign In"}
                {!isLoading && <ArrowRight size={18} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium text-gray-400">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Real Google Login */}
            <div className="flex justify-center">
              {isGoogleLoading ? (
                <p className="text-sm font-medium text-green-700">
                  Please wait...
                </p>
              ) : (
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    if (!credentialResponse.credential) {
                      toast.error("Google credential was not received.");
                      return;
                    }

                    handleGoogleSuccess(credentialResponse.credential);
                  }}
                  onError={() => {
                    toast.error("Google sign-in failed. Please try again.");
                  }}
                  text="continue_with"
                  theme="outline"
                  shape="rectangular"
                  size="large"
                  width="320"
                />
              )}
            </div>

            {/* Register Link */}
            <p className="mt-8 text-center text-sm text-gray-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-green-700 transition hover:text-green-900"
              >
                Create Account
              </Link>
            </p>

          </div>
        </div>
      </div>
    </section>
  );
}
