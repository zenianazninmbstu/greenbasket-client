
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


const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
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

    router.push("/");
    router.refresh();
  } catch (error) {
    toast.error(
      error instanceof Error ? error.message : "Something went wrong"
    );
  } finally {
    setIsLoading(false);
  }
};


  const handleGoogleLogin = () => {
    setIsGoogleLoading(true);

    toast.info("Google authentication will be connected during backend integration.");

    setIsGoogleLoading(false);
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

            
{/* Google Login */}
<button
  type="button"
  onClick={handleGoogleLogin}
  disabled={isGoogleLoading || isLoading}
  className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 transition hover:border-green-600 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-60"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    className="h-5 w-5 shrink-0"
    aria-hidden="true"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.99 46.98 31.82 46.98 24.55Z"
    />
    <path
      fill="#FBBC05"
      d="M10.54 28.59A14.4 14.4 0 0 1 9.77 24c0-1.59.28-3.13.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.54 2.56 10.78l7.98-6.19Z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.47 0 11.9-2.13 15.87-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.14 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
    />
  </svg>

  {isGoogleLoading ? "Please wait..." : "Continue with Google"}
</button>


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
