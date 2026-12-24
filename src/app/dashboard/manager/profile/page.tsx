
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, UserRound, Save, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const API_URL = "http://localhost:5000/api";

interface ManagerProfile {
  name: string;
  email: string;
  storeName?: string;
}

export default function ManagerProfilePage() {
  const [profile, setProfile] = useState<ManagerProfile>({
    name: "",
    email: "",
    storeName: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const getToken = () => localStorage.getItem("greenbasket-token");

  useEffect(() => {
    const fetchProfile = async () => {
      const token = getToken();

      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load profile.");
        }

        setProfile({
          name: data.user.name || "",
          email: data.user.email || "",
          storeName: data.user.storeName || "",
        });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/auth/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update profile.");
      }

      toast.success("Profile updated successfully!");
      setProfile((previous) => ({
        ...previous,
        ...data.user,
      }));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Profile update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAF7] px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/manager"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            Store Management
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Manager Profile
          </h1>
          <p className="mt-2 text-gray-500">
            View and update your personal information.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50">
              <UserRound size={32} className="text-green-700" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Personal Information
              </h2>
              <p className="text-sm text-gray-500">
                Manage your account details.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-gray-500">
              Loading profile...
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profile.name}
                  onChange={(event) =>
                    setProfile({ ...profile, name: event.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={profile.email}
                  onChange={(event) =>
                    setProfile({ ...profile, email: event.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Name
                </label>
                <input
                  type="text"
                  value={profile.storeName || ""}
                  readOnly
                  className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500 outline-none"
                  placeholder="No store name assigned"
                />
                <p className="mt-1 text-xs text-gray-400">
                  Store name is read-only on this page.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
