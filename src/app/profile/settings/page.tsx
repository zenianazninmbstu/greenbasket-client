
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  UserRound,
  Mail,
  Save,
  X,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

const API_URL = "http://localhost:5000/api";

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "store_manager" | "admin";
  profileImage?: string;
  storeName?: string;
}

export default function AccountSettingsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
        setName(data.user.name);
        setEmail(data.user.email);
        setProfileImage(data.user.profileImage || "");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileChange = (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    setSelectedFile(file);
    setRemoveImage(false);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setProfileImage("");
    setRemoveImage(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required");
      return;
    }

    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login again");
      window.location.href = "/login";
      return;
    }

    setSaving(true);

    try {
      let updatedImage = profileImage;

      // Upload selected profile image
      if (selectedFile) {
        const formData = new FormData();
        formData.append("image", selectedFile);

        const uploadResponse = await fetch(`${API_URL}/uploads/profile`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadData.success) {
          throw new Error(uploadData.message || "Image upload failed");
        }

        updatedImage = uploadData.imageUrl;
      }

      if (removeImage) {
        updatedImage = "";
      }

      // Update profile information
      const response = await fetch(`${API_URL}/auth/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          profileImage: updatedImage,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Profile update failed");
      }

      const updatedUser = data.user;

      setUser(updatedUser);
      setName(updatedUser.name);
      setEmail(updatedUser.email);
      setProfileImage(updatedUser.profileImage || "");
      setSelectedFile(null);
      setRemoveImage(false);

      // Update Navbar user information
      localStorage.setItem(
        "greenbasket-user",
        JSON.stringify({
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          profileImage: updatedUser.profileImage || "",
        })
      );

      window.dispatchEvent(new Event("greenbasket-update"));

      toast.success("Account settings updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  const roleLabels: Record<UserProfile["role"], string> = {
    customer: "Customer",
    store_manager: "Store Manager",
    admin: "Administrator",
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
      <div className="flex min-h-[70vh] flex-col items-center justify-center">
        <UserRound className="mb-4 h-12 w-12 text-gray-400" />
        <h2 className="text-xl font-semibold text-gray-800">
          Unable to load account settings
        </h2>
        <Link href="/login" className="mt-4 text-green-700 hover:underline">
          Login to continue
        </Link>
      </div>
    );
  }

  const currentImage = preview || (removeImage ? "" : profileImage);

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/profile"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Back to My Profile
        </Link>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-green-900 to-green-700 px-6 py-10 text-white sm:px-10">
            <div className="flex items-center gap-3">
              <Settings size={28} />
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-green-100">
                  GreenBasket Account
                </p>
                <h1 className="mt-1 text-3xl font-bold">Account Settings</h1>
              </div>
            </div>
            <p className="mt-3 text-sm text-green-100">
              Manage your profile picture and personal information.
            </p>
          </div>

          <form onSubmit={handleSave} className="px-6 py-8 sm:px-10">
            <div className="mb-8 border-b border-gray-100 pb-8">
              <h2 className="mb-5 text-lg font-bold text-gray-900">
                Profile Picture
              </h2>

              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-green-100 bg-green-50">
                  {currentImage ? (
                    <img
                      src={currentImage}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-green-800">
                      {name.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
                  >
                    <Camera size={17} />
                    {currentImage ? "Change Photo" : "Upload Photo"}
                  </button>

                  {currentImage && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <X size={17} />
                      Remove
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />
              </div>

              <p className="mt-4 text-xs text-gray-500">
                JPG, PNG or other image formats. Maximum file size: 5MB.
              </p>
            </div>

            <div className="mb-8">
              <h2 className="mb-5 text-lg font-bold text-gray-900">
                Personal Information
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <UserRound size={17} className="text-green-700" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    required
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <Mail size={17} className="text-green-700" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <ShieldCheck size={17} className="text-green-700" />
                    Account Role
                  </label>
                  <input
                    type="text"
                    value={roleLabels[user.role]}
                    disabled
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500"
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    Your account role cannot be changed from settings.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                href="/profile"
                className="rounded-xl border border-gray-300 px-6 py-3 text-center font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-7 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
