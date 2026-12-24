
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  Search,
  ShieldCheck,
  ShieldOff,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

type Manager = {
  _id: string;
  name: string;
  email: string;
  isBlocked: boolean;
  createdAt?: string;
};

export default function ManageStoreManagersPage() {
  const [managers, setManagers] = useState<Manager[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchManagers = useCallback(async () => {
    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login as administrator");
      window.location.href = "/login";
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/admin/store-managers",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load store managers");
      }

      setManagers(result.managers || []);
    } catch (error) {
      console.error("Manager fetch error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load store managers"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchManagers();
  }, [fetchManagers]);

  const toggleManagerStatus = async (manager: Manager) => {
    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login first");
      return;
    }

    try {
      setUpdatingId(manager._id);

      const response = await fetch(
        `http://localhost:5000/api/auth/admin/store-managers/${manager._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isBlocked: !manager.isBlocked,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update manager");
      }

      setManagers((previous) =>
        previous.map((item) =>
          item._id === manager._id
            ? result.manager
            : item
        )
      );

      toast.success(
        manager.isBlocked
          ? "Manager account activated successfully"
          : "Manager account deactivated successfully"
      );
    } catch (error) {
      console.error("Manager status update error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update manager status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredManagers = managers.filter((manager) => {
    const query = search.toLowerCase();

    return (
      manager.name.toLowerCase().includes(query) ||
      manager.email.toLowerCase().includes(query)
    );
  });

  const activeManagers = managers.filter(
    (manager) => !manager.isBlocked
  ).length;

  const blockedManagers = managers.filter(
    (manager) => manager.isBlocked
  ).length;

  return (
    <main className="min-h-screen bg-[#f6f8f5] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/dashboard/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#174c35] hover:text-green-700"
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
              Manage Store Managers
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View and manage all registered store manager accounts.
            </p>
          </div>

          <button
            onClick={fetchManagers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-3">

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Managers
              </p>
              <Users className="text-blue-600" size={23} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              {loading ? "..." : managers.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Active Managers
              </p>
              <ShieldCheck className="text-green-600" size={23} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-green-700">
              {loading ? "..." : activeManagers}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Deactivated Managers
              </p>
              <ShieldOff className="text-red-500" size={23} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-red-600">
              {loading ? "..." : blockedManagers}
            </h2>
          </div>

        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Store Manager List
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage registered manager accounts.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-gray-500">
              <Loader2 className="animate-spin text-green-700" size={24} />
              Loading store managers...
            </div>
          ) : filteredManagers.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Users size={42} className="mb-3 text-gray-300" />

              <h3 className="text-lg font-semibold text-gray-800">
                No Store Managers Found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {search
                  ? "Try another search keyword."
                  : "No store managers have registered yet."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-6 py-4 font-semibold">Manager</th>
                    <th className="px-6 py-4 font-semibold">Email</th>
                    <th className="px-6 py-4 font-semibold">Joined</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredManagers.map((manager) => (
                    <tr
                      key={manager._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-[#174c35]">
                            {manager.name.charAt(0).toUpperCase()}
                          </div>

                          <span className="font-semibold text-gray-800">
                            {manager.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-600">
                        {manager.email}
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-500">
                        {manager.createdAt
                          ? new Date(manager.createdAt).toLocaleDateString(
                              "en-BD"
                            )
                          : "N/A"}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            manager.isBlocked
                              ? "bg-red-50 text-red-600"
                              : "bg-green-50 text-green-700"
                          }`}
                        >
                          {manager.isBlocked ? "Deactivated" : "Active"}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          onClick={() => toggleManagerStatus(manager)}
                          disabled={updatingId === manager._id}
                          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            manager.isBlocked
                              ? "bg-green-600 text-white hover:bg-green-700"
                              : "bg-red-50 text-red-600 hover:bg-red-100"
                          }`}
                        >
                          {updatingId === manager._id ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : manager.isBlocked ? (
                            <ShieldCheck size={15} />
                          ) : (
                            <ShieldOff size={15} />
                          )}

                          {manager.isBlocked ? "Activate" : "Deactivate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
            Showing {filteredManagers.length} of {managers.length} store managers
          </div>

        </section>

      </div>
    </main>
  );
}
