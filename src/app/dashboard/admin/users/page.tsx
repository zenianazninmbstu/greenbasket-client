
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  Search,
  ShieldCheck,
  ShieldOff,
  Loader2,
  RefreshCw,
  Store,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

type UserRole = "customer" | "store_manager";

type User = {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  storeName?: string;
  profileImage?: string;
  createdAt?: string;
};

type UserFilter = "all" | "customer" | "store_manager";

export default function ManageUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<UserFilter>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login as administrator");
      window.location.href = "/login";
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 401 || response.status === 403) {
          toast.error(result.message || "Admin access required");
          return;
        }

        throw new Error(result.message || "Failed to load users");
      }

      setUsers(result.users || []);
    } catch (error) {
      console.error("Users fetch error:", error);

      toast.error(
        error instanceof Error ? error.message : "Could not load users"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const toggleUserStatus = async (user: User) => {
    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login first");
      return;
    }

    try {
      setUpdatingId(user._id);

      const response = await fetch(
        `${API_URL}/auth/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isBlocked: !user.isBlocked,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update user");
      }

      setUsers((previous) =>
        previous.map((item) =>
          item._id === user._id ? result.user : item
        )
      );

      toast.success(
        user.isBlocked
          ? "User account activated successfully"
          : "User account deactivated successfully"
      );
    } catch (error) {
      console.error("User status update error:", error);

      toast.error(
        error instanceof Error ? error.message : "Could not update user"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const totalCustomers = users.filter(
    (user) => user.role === "customer"
  ).length;

  const totalManagers = users.filter(
    (user) => user.role === "store_manager"
  ).length;

  const activeUsers = users.filter((user) => !user.isBlocked).length;

  const blockedUsers = users.filter((user) => user.isBlocked).length;

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesRole = filter === "all" || user.role === filter;

      const matchesSearch =
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        (user.storeName || "").toLowerCase().includes(query);

      return matchesRole && matchesSearch;
    });
  }, [users, search, filter]);

  return (
    <main className="min-h-screen bg-[#f6f8f5] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#174c35] transition hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Back to Admin Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              Administration
            </p>

            <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Manage Users
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View and manage registered customers and store managers.
            </p>
          </div>

          <button
            onClick={fetchUsers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <Users className="text-blue-600" size={23} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {loading ? "..." : users.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">Customers</p>
              <UserRound className="text-blue-600" size={23} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {loading ? "..." : totalCustomers}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Store Managers
              </p>
              <Store className="text-purple-600" size={23} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {loading ? "..." : totalManagers}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">Active Users</p>
              <ShieldCheck className="text-green-600" size={23} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-green-700">
              {loading ? "..." : activeUsers}
            </h2>

            <p className="mt-1 text-xs text-red-500">
              {loading ? "..." : `${blockedUsers} deactivated`}
            </p>
          </div>
        </section>

        {/* User List */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                User Directory
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Search, filter and manage user accounts.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email or store..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>
          </div>

          {/* Role Filters */}
          <div className="flex flex-wrap gap-2 border-b border-gray-100 px-5 py-4">
            {(
              [
                { value: "all", label: "All Users" },
                { value: "customer", label: "Customers" },
                { value: "store_manager", label: "Store Managers" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  filter === item.value
                    ? "bg-[#174c35] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
              <Loader2 className="animate-spin text-green-700" size={24} />
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Users size={42} className="mb-3 text-gray-300" />

              <h3 className="text-lg font-semibold text-gray-800">
                No Users Found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {search || filter !== "all"
                  ? "Try another search keyword or role filter."
                  : "No users have registered yet."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-6 py-4 font-semibold">User</th>
                    <th className="px-6 py-4 font-semibold">Email</th>
                    <th className="px-6 py-4 font-semibold">Role / Store</th>
                    <th className="px-6 py-4 font-semibold">Joined</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-green-100 font-bold text-[#174c35]">
                            {user.profileImage ? (
                              <img
                                src={user.profileImage}
                                alt={user.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              user.name.charAt(0).toUpperCase()
                            )}
                          </div>

                          <span className="font-semibold text-gray-800">
                            {user.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-600">
                        {user.email}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            user.role === "store_manager"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {user.role === "store_manager"
                            ? "Store Manager"
                            : "Customer"}
                        </span>

                        {user.role === "store_manager" && (
                          <p className="mt-2 text-xs text-gray-500">
                            {user.storeName || "No store assigned"}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-500">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString(
                              "en-BD"
                            )
                          : "N/A"}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            user.isBlocked
                              ? "bg-red-50 text-red-600"
                              : "bg-green-50 text-green-700"
                          }`}
                        >
                          {user.isBlocked ? "Deactivated" : "Active"}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          onClick={() => toggleUserStatus(user)}
                          disabled={updatingId === user._id}
                          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.isBlocked
                              ? "bg-green-600 text-white hover:bg-green-700"
                              : "bg-red-50 text-red-600 hover:bg-red-100"
                          }`}
                        >
                          {updatingId === user._id ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : user.isBlocked ? (
                            <ShieldCheck size={15} />
                          ) : (
                            <ShieldOff size={15} />
                          )}

                          {user.isBlocked ? "Activate" : "Deactivate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
            Showing {filteredUsers.length} of {users.length} users
          </div>
        </section>
      </div>
    </main>
  );
}
