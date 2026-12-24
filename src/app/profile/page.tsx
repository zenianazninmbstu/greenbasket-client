
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  Mail,
  ShieldCheck,
  Store,
  Settings,
  Camera,
} from "lucide-react";
import { toast } from "sonner";

const API_URL = "http://localhost:5000/api";

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "store_manager" | "admin";
  storeName?: string;
  profileImage?: string;
  createdAt?: string;
}

export default function MyProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("greenbasket-token");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load profile");
        }

        setUser(data.user);

        localStorage.setItem(
          "greenbasket-user",
          JSON.stringify({
            id: data.user._id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            profileImage: data.user.profileImage || "",
          })
        );

        window.dispatchEvent(new Event("greenbasket-update"));
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const roleLabels: Record<UserProfile["role"], string> = {
    customer: "Customer",
    store_manager: "Store Manager",
    admin: "Administrator",
  };

  const dashboardLinks: Record<UserProfile["role"], string> = {
    customer: "/dashboard/customer",
    store_manager: "/dashboard/manager",
    admin: "/dashboard/admin",
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-700 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
        <UserRound className="mb-4 h-12 w-12 text-gray-400" />
        <h2 className="text-xl font-semibold text-gray-800">
          Profile unavailable
        </h2>
        <Link href="/login" className="mt-4 text-green-700 hover:underline">
          Login to continue
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-green-900 to-green-700 px-6 py-10 text-white sm:px-10">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-green-100">
              GreenBasket Account
            </p>
            <h1 className="mt-2 text-3xl font-bold">My Profile</h1>
            <p className="mt-2 text-sm text-green-100">
              View your personal information and account details.
            </p>
          </div>

          <div className="px-6 py-8 sm:px-10">
            <div className="flex flex-col items-center gap-5 border-b border-gray-100 pb-8 sm:flex-row">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-green-100 bg-green-50">
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-4xl font-bold text-green-800">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="absolute bottom-0 right-0 rounded-full bg-green-700 p-2 text-white">
                  <Camera size={14} />
                </div>
              </div>

              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-bold text-gray-900">
                  {user.name}
                </h2>
                <p className="mt-1 text-gray-500">{user.email}</p>
                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-1.5 text-sm font-semibold text-green-800">
                  <ShieldCheck size={16} />
                  {roleLabels[user.role]}
                </span>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="mb-5 text-lg font-bold text-gray-900">
                Account Information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                  <div className="mb-3 flex items-center gap-2 text-green-700">
                    <UserRound size={19} />
                    <span className="text-sm font-semibold">Full Name</span>
                  </div>
                  <p className="font-medium text-gray-900">{user.name}</p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                  <div className="mb-3 flex items-center gap-2 text-green-700">
                    <Mail size={19} />
                    <span className="text-sm font-semibold">Email Address</span>
                  </div>
                  <p className="break-all font-medium text-gray-900">
                    {user.email}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                  <div className="mb-3 flex items-center gap-2 text-green-700">
                    <ShieldCheck size={19} />
                    <span className="text-sm font-semibold">Account Role</span>
                  </div>
                  <p className="font-medium text-gray-900">
                    {roleLabels[user.role]}
                  </p>
                </div>

                {user.role === "store_manager" && (
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
                    <div className="mb-3 flex items-center gap-2 text-green-700">
                      <Store size={19} />
                      <span className="text-sm font-semibold">Store Name</span>
                    </div>
                    <p className="font-medium text-gray-900">
                      {user.storeName || "Not assigned yet"}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/profile/settings"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-800 px-6 py-3 font-semibold text-white transition hover:bg-green-900"
              >
                <Settings size={18} />
                Account Settings
              </Link>

              <Link
                href={dashboardLinks[user.role]}
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-green-800 px-6 py-3 font-semibold text-green-800 transition hover:bg-green-50"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
