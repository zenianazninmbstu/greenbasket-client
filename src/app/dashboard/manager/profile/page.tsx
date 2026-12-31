
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  Save,
  RefreshCw,
  Camera,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

interface ManagerProfile {
  name: string;
  email: string;
  storeName: string;
  profileImage: string;
}

export default function ManagerProfilePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ManagerProfile>({
    name: "",
    email: "",
    storeName: "",
    profileImage: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState("");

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
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load profile.");
        }

        setProfile({
          name: data.user?.name || "",
          email: data.user?.email || "",
          storeName: data.user?.storeName || "",
          profileImage: data.user?.profileImage || "",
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

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${API_URL}/uploads/profile`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.imageUrl) {
        throw new Error(data.message || "Image upload failed.");
      }

      setProfile((previous) => ({
        ...previous,
        profileImage: data.imageUrl,
      }));

      setPreview(URL.createObjectURL(file));

      toast.success("Profile image uploaded successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleUpdate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    if (!profile.name.trim() || !profile.email.trim()) {
      toast.error("Name and email are required.");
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
          name: profile.name.trim(),
          email: profile.email.trim(),
          profileImage: profile.profileImage,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update profile.");
      }

      setProfile((previous) => ({
        ...previous,
        name: data.user?.name ?? previous.name,
        email: data.user?.email ?? previous.email,
        storeName: data.user?.storeName ?? previous.storeName,
        profileImage:
          data.user?.profileImage ?? previous.profileImage,
      }));

      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Profile update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const displayedImage = preview || profile.profileImage;

  return (
    <main className="min-h-screen bg-[#F8FAF7] px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/manager"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-900"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            Store Management
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
            Manager Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            View and update your personal information.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7 flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-green-100 bg-green-50">
                {displayedImage ? (
                  <img
                    src={displayedImage}
                    alt="Manager profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={42} className="text-green-700" />
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || loading}
                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-green-700 text-white shadow transition hover:bg-green-800 disabled:opacity-60"
                aria-label="Upload profile image"
              >
                {uploading ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Camera size={17} />
                )}
              </button>
            </div>

            <div className="text-center sm:text-left">
              <h2 className="text-xl font-bold text-gray-900">
                Personal Information
              </h2>

              <p className="text-sm text-gray-500">
                Manage your account details and profile picture.
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || loading}
                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900 disabled:opacity-60"
              >
                <Upload size={15} />
                {uploading ? "Uploading..." : "Change Profile Image"}
              </button>

              <p className="mt-1 text-xs text-gray-400">
                JPG, PNG or WebP. Maximum 5MB.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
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
                    setProfile((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  className="w-full min-w-0 rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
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
                    setProfile((previous) => ({
                      ...previous,
                      email: event.target.value,
                    }))
                  }
                  className="w-full min-w-0 rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Name
                </label>

                <input
                  type="text"
                  value={profile.storeName}
                  readOnly
                  className="w-full min-w-0 cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500 outline-none"
                  placeholder="No store name assigned"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Store name is read-only on this page.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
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
