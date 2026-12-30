
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShoppingBasket,
  UserRound,
  Store,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  User,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

export default function RegisterForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    profileImage: "",
    password: "",
    confirmPassword: "",
    role: "customer",
  });

  const getPasswordError = (password: string) => {
    if (!password) return "";
    if (password.length < 6) {
      return "Password must be at least 6 characters.";
    }
    if (!/[A-Z]/.test(password)) {
      return "Password must contain at least one uppercase letter.";
    }
    if (!/[a-z]/.test(password)) {
      return "Password must contain at least one lowercase letter.";
    }
    return "";
  };

  const passwordError = getPasswordError(formData.password);

  const confirmPasswordError =
    formData.confirmPassword &&
    formData.password !== formData.confirmPassword
      ? "Passwords do not match."
      : "";

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (formData.name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!formData.email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    if (passwordError) {
      toast.error(passwordError);
      return;
    }

    if (!formData.confirmPassword) {
      toast.error("Please confirm your password.");
      return;
    }

    if (confirmPasswordError) {
      toast.error(confirmPasswordError);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          profileImage: formData.profileImage.trim(),
          password: formData.password,
          role: formData.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      toast.success("Account created successfully!");
      router.push("/login");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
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
        body: JSON.stringify({
          credential,
          role: formData.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Google signup failed.");
      }

      localStorage.setItem("greenbasket-token", data.token);
      localStorage.setItem("greenbasket-user", JSON.stringify(data.user));

      toast.success("Google signup successful!");

      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Google authentication failed."
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-[#F8FAF7] px-4 py-8 sm:px-6 lg:py-10">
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

            <div className="mt-20">
              <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold tracking-widest text-green-100">
                JOIN OUR COMMUNITY
              </span>

              <h2 className="mt-6 text-4xl font-extrabold leading-tight">
                Start Your
                <br />
                Fresh Journey!
              </h2>

              <p className="mt-4 max-w-sm text-base leading-7 text-green-100/80">
                Create your GreenBasket account and enjoy a smarter,
                healthier, and more convenient grocery shopping experience.
              </p>
            </div>
          </div>

          <p className="relative z-10 text-sm text-green-100/60">
            Fresh food. Better living. Everyday.
          </p>
        </div>

        {/* Registration Form */}
        <div className="flex items-center justify-center p-5 sm:p-8 lg:p-8">
          <div className="w-full max-w-md">
            <div className="mb-5 lg:hidden">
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
              <p className="text-xs font-bold uppercase tracking-widest text-green-600">
                Join GreenBasket
              </p>

              <h1 className="mt-1.5 text-3xl font-extrabold text-gray-900">
                Create Account
              </h1>

              <p className="mt-1.5 text-sm text-gray-500">
                Fill in your information to get started.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-1 block text-sm font-semibold text-gray-700"
                >
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-sm font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                  />
                </div>
              </div>

              {/* Photo URL */}
              <div>
                <label
                  htmlFor="profileImage"
                  className="mb-1 block text-sm font-semibold text-gray-700"
                >
                  Photo URL (Optional)
                </label>

                <input
                  id="profileImage"
                  name="profileImage"
                  type="url"
                  value={formData.profileImage}
                  onChange={handleChange}
                  placeholder="https://example.com/photo.jpg"
                  className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                />
              </div>

              {/* Account Role */}
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Select Account Type
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((previous) => ({
                        ...previous,
                        role: "customer",
                      }))
                    }
                    className={`flex h-12 items-center justify-center gap-2 rounded-xl border-2 px-2 text-sm font-semibold transition ${
                      formData.role === "customer"
                        ? "border-green-600 bg-green-50 text-green-800"
                        : "border-gray-200 bg-white text-gray-500 hover:border-green-300"
                    }`}
                  >
                    <UserRound size={19} />
                    Customer
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData((previous) => ({
                        ...previous,
                        role: "store_manager",
                      }))
                    }
                    className={`flex h-12 items-center justify-center gap-2 rounded-xl border-2 px-2 text-sm font-semibold transition ${
                      formData.role === "store_manager"
                        ? "border-green-600 bg-green-50 text-green-800"
                        : "border-gray-200 bg-white text-gray-500 hover:border-green-300"
                    }`}
                  >
                    <Store size={19} />
                    Store Manager
                  </button>
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    required
                    aria-invalid={Boolean(passwordError)}
                    className={`h-11 w-full rounded-xl border bg-gray-50 pl-11 pr-11 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-4 focus:ring-green-100 ${
                      passwordError
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-gray-200 focus:border-green-600"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-green-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {passwordError ? (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {passwordError}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-gray-400">
                    At least 6 characters, including uppercase and lowercase letters.
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1 block text-sm font-semibold text-gray-700"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                    aria-invalid={Boolean(confirmPasswordError)}
                    className={`h-11 w-full rounded-xl border bg-gray-50 pl-11 pr-11 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-4 focus:ring-green-100 ${
                      confirmPasswordError
                        ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                        : "border-gray-200 focus:border-green-600"
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-green-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {confirmPasswordError && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {confirmPasswordError}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading || isGoogleLoading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-sm font-bold text-white shadow-lg shadow-green-700/20 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Please wait..." : "Create Account"}
                {!isLoading && <ArrowRight size={18} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium text-gray-400">
                OR SIGN UP WITH
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Sign Up */}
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
                    toast.error("Google signup failed. Please try again.");
                  }}
                  text="signup_with"
                  theme="outline"
                  shape="rectangular"
                  size="large"
                  width="320"
                />
              )}
            </div>

            <p className="mt-5 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-green-700 transition hover:text-green-900"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
