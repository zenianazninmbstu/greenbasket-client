
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  Package,
  ArrowRight,
  RefreshCw,
  LayoutDashboard,
  UserRound,
  Menu,
  X,
  Leaf,
  LogOut,
  ClipboardList,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

interface Order {
  _id: string;
  items: {
    name: string;
    quantity: number;
    price: number;
    image?: string;
  }[];
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

const navigation = [
  {
    name: "Overview",
    href: "/dashboard/customer",
    icon: LayoutDashboard,
  },
  {
    name: "My Orders",
    href: "/dashboard/customer/orders",
    icon: ClipboardList,
  },
  {
    name: "My Profile",
    href: "/profile",
    icon: UserRound,
  },
];

export default function CustomerDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("greenbasket-token");

        if (!token) {
          toast.error("Please login to view your dashboard");
          window.location.href = "/login";
          return;
        }

        const response = await fetch(`${API_URL}/orders/my-orders`, {
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load orders");
        }

        setOrders(data.orders || []);
      } catch (error) {
        console.error("Customer dashboard error:", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load your orders"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "cancelled"
  ).length;

  const stats = [
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      title: "Completed Orders",
      value: completedOrders,
      icon: CheckCircle,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Cancelled Orders",
      value: cancelledOrders,
      icon: XCircle,
      color: "bg-red-100 text-red-700",
    },
  ];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      case "processing":
        return "bg-blue-100 text-blue-700";
      case "shipped":
        return "bg-purple-100 text-purple-700";
      case "confirmed":
        return "bg-indigo-100 text-indigo-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

 if (loading) {
  return (
    <main className="min-h-screen w-full bg-[#f6f8f5] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-8">
        {/* Dashboard Heading Skeleton */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-3">
            <div className="h-8 w-64 rounded-lg bg-gray-200" />
            <div className="h-4 w-80 max-w-full rounded bg-gray-200" />
          </div>
          <div className="h-12 w-48 rounded-xl bg-green-100" />
        </div>

        {/* Statistics Skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-3">
                  <div className="h-4 w-28 rounded bg-gray-200" />
                  <div className="h-9 w-16 rounded bg-gray-200" />
                </div>
                <div className="h-12 w-12 rounded-xl bg-green-100" />
              </div>
            </div>
          ))}
        </div>

        {/* Recent Orders Skeleton */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <div className="h-6 w-36 rounded bg-gray-200" />
            <div className="mt-3 h-4 w-64 max-w-full rounded bg-gray-100" />
          </div>

          <div className="space-y-5 p-5">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div className="h-4 w-28 rounded bg-gray-200" />
                <div className="h-4 w-24 rounded bg-gray-100" />
                <div className="h-4 w-16 rounded bg-gray-100" />
                <div className="h-4 w-20 rounded bg-gray-200" />
                <div className="h-7 w-20 rounded-full bg-green-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

  return (
    <div className="relative flex min-h-screen w-full items-stretch bg-[#f6f8f5]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 top-20 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Customer Sidebar */}
      <aside
        className={`fixed bottom-0 left-0 top-20 z-40 flex h-[calc(100dvh-5rem)] w-72 flex-col overflow-y-auto bg-[#123d2b] text-white shadow-xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
          <Link
            href="/"
            className="flex items-center gap-2"
            onClick={() => setSidebarOpen(false)}
          >
            <Leaf size={30} className="text-[#b8e4a5]" />
            <span className="text-2xl font-bold tracking-tight">
              GreenBasket
            </span>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={24} />
          </button>
        </div>

        {/* Sidebar Heading */}
        <div className="shrink-0 px-6 py-7">
          <p className="text-xs font-semibold uppercase tracking-[2px] text-green-200">
            Customer Area
          </p>

          <h2 className="mt-2 text-lg font-semibold">
            Customer Panel
          </h2>

          <p className="mt-1 text-sm text-green-100/70">
            Manage your grocery orders
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 px-4 pb-6">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.name === "Overview";

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#b8e4a5] text-[#123d2b]"
                    : "text-green-50 hover:bg-white/10"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-auto shrink-0 border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-50 hover:bg-white/10"
            onClick={() => setSidebarOpen(false)}
          >
            <LogOut size={19} />
            Back to Website
          </Link>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="min-w-0 w-full flex-1">
        {/* Dashboard Header */}
        <header className="sticky top-20 z-20 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm sm:px-8 lg:top-0">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <div className="min-w-0">
              <p className="text-xs text-gray-500 sm:text-sm">
                GreenBasket / Customer
              </p>

              <h1 className="truncate text-base font-bold text-gray-900 sm:text-xl">
                Dashboard Overview
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f3e5] font-bold text-[#174c35]">
              C
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                GreenBasket Customer
              </p>
              <p className="text-xs text-gray-500">
                Customer Account
              </p>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="space-y-8 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Customer Dashboard
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Welcome back! Manage your grocery orders here.
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
            >
              <ShoppingBag size={18} />
              Continue Shopping
            </Link>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        {stat.title}
                      </p>

                      <h3 className="mt-2 text-3xl font-bold text-gray-900">
                        {stat.value}
                      </h3>
                    </div>

                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={24} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Status Chart */}
<div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
  <div className="mb-5">
    <h2 className="text-xl font-bold text-gray-900">
      Order Status Overview
    </h2>
    <p className="mt-1 text-sm text-gray-500">
      Visual summary of your grocery orders.
    </p>
  </div>

  {totalOrders === 0 ? (
    <div className="py-12 text-center">
      <Package className="mx-auto h-12 w-12 text-gray-300" />
      <p className="mt-3 text-sm text-gray-500">
        No order data available yet.
      </p>
    </div>
  ) : (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={[
              {
                name: "Pending",
                value: pendingOrders,
                color: "#EAB308",
              },
              {
                name: "In Progress",
                value: orders.filter((order) =>
                  ["confirmed", "processing", "shipped"].includes(
                    order.status
                  )
                ).length,
                color: "#3B82F6",
              },
              {
                name: "Delivered",
                value: completedOrders,
                color: "#16A34A",
              },
              {
                name: "Cancelled",
                value: cancelledOrders,
                color: "#EF4444",
              },
            ].filter((item) => item.value > 0)}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="45%"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={4}
            label
          >
            {[
              "#EAB308",
              "#3B82F6",
              "#16A34A",
              "#EF4444",
            ].map((color, index) => (
              <Cell key={index} fill={color} />
            ))}
          </Pie>

          <Tooltip />
          <Legend verticalAlign="bottom" height={35} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )}
</div>

          {/* Recent Orders */}
          <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Recent Orders
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Track your latest grocery orders.
                </p>
              </div>

              <Link
                href="/dashboard/customer/orders"
                className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-800"
              >
                View All Orders
                <ArrowRight size={16} />
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <Package
                  size={48}
                  className="mx-auto text-gray-300"
                />

                <h3 className="mt-4 text-lg font-semibold text-gray-800">
                  No orders yet
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Your recent orders will appear here.
                </p>

                <Link
                  href="/shop"
                  className="mt-5 inline-flex rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Order ID</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Items</th>
                      <th className="px-5 py-4">Total</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {orders.slice(0, 5).map((order) => (
                      <tr
                        key={order._id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-5 py-4 font-semibold text-gray-800">
                          #{order._id.slice(-8).toUpperCase()}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {order.items.reduce(
                            (sum, item) => sum + item.quantity,
                            0
                          )}{" "}
                          items
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                          ৳{order.total.toLocaleString()}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <footer className="pb-4 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} GreenBasket Customer Panel. All
            rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
}
