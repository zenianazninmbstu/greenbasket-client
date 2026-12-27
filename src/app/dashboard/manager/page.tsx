
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  RefreshCw,
  ArrowLeft,
  PackageCheck,
  AlertTriangle,
  XCircle,
  ClipboardList,
  Wallet,
  ShoppingBasket,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

interface ManagerStats {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
}

interface Order {
  _id: string;
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: string;
  paymentStatus: string;
  deliveryAddress: string;
  city: string;
  phone: string;
  createdAt: string;
}

const statuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function ManagerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<ManagerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const getToken = () => {
    return localStorage.getItem("greenbasket-token");
  };

  const fetchStats = async () => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      setStatsLoading(true);

      const response = await fetch(`${API_URL}/manager/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load statistics.");
      }

      setStats(data.stats);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchOrders = async () => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load orders.");
      }

      setOrders(data.orders || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  const refreshDashboard = async () => {
    await Promise.all([fetchStats(), fetchOrders()]);
  };

  useEffect(() => {
    refreshDashboard();
  }, []);

  const updateStatus = async (orderId: string, status: string) => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      setUpdatingId(orderId);

      const response = await fetch(
        `${API_URL}/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not update order status."
        );
      }

      toast.success("Order status updated.");
      await refreshDashboard();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const statCards = [
    {
      title: "Total Products",
      value: stats?.totalProducts,
      icon: Package,
      color: "text-green-700",
      bg: "bg-green-50",
    },
    {
      title: "Available Products",
      value: stats?.availableProducts,
      icon: PackageCheck,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Low Stock Products",
      value: stats?.lowStockProducts,
      icon: AlertTriangle,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      title: "Out of Stock Products",
      value: stats?.outOfStockProducts,
      icon: XCircle,
      color: "text-red-500",
      bg: "bg-red-50",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders,
      icon: ClipboardList,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Pending Orders",
      value: stats?.pendingOrders,
      icon: ShoppingBasket,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      title: "Completed Orders",
      value: stats?.completedOrders,
      icon: Truck,
      color: "text-teal-600",
      bg: "bg-teal-50",
    },
    {
      title: "Total Sales",
      value: stats?.totalSales,
      icon: Wallet,
      color: "text-green-700",
      bg: "bg-green-50",
      isCurrency: true,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8FAF7] px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-green-700"
        >
          <ArrowLeft size={17} /> Back to Home
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
              Store Management
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Manager Dashboard
            </h1>
            <p className="mt-2 text-gray-500">
              Monitor your store products, orders and sales.
            </p>
          </div>

          <button
            onClick={refreshDashboard}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="mb-10">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Store Overview
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div
                    className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${card.bg}`}
                  >
                    <Icon size={23} className={card.color} />
                  </div>

                  <p className="text-sm text-gray-500">
                    {card.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-gray-900">
                    {statsLoading
                      ? "..."
                      : card.value === undefined
                        ? "0"
                        : card.isCurrency
                          ? `৳${card.value.toLocaleString("en-BD", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`
                          : card.value.toLocaleString()}
                  </h3>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            Manage Orders
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            View customer orders and update their status.
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center text-gray-500">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
            <Package className="mx-auto mb-4 text-gray-300" size={45} />
            <h2 className="text-xl font-bold text-gray-800">
              No orders found
            </h2>
            <p className="mt-2 text-gray-500">
              New customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                  <div>
                    <p className="text-xs text-gray-400">Order ID</p>
                    <h3 className="font-bold text-gray-900">
                      #{order._id.slice(-8).toUpperCase()}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-2 text-xs font-bold capitalize text-green-700">
                    {order.status}
                  </span>
                </div>

                <div className="grid gap-5 py-5 md:grid-cols-2">
                  <div>
                    <h4 className="mb-3 font-semibold text-gray-800">
                      Order Items
                    </h4>

                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div
                          key={`${order._id}-${index}`}
                          className="flex justify-between gap-3 text-sm"
                        >
                          <span className="text-gray-600">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-medium text-gray-800">
                            ৳{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-sm text-gray-600">
                      Phone: {order.phone}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      Address: {order.deliveryAddress}, {order.city}
                    </p>
                  </div>

                  <div className="flex flex-col justify-between gap-5 md:items-end">
                    <div className="md:text-right">
                      <p className="text-xs text-gray-400">Order Total</p>
                      <p className="text-2xl font-bold text-green-700">
                        ৳{order.total.toFixed(2)}
                      </p>
                      <p className="mt-1 text-xs capitalize text-gray-500">
                        Payment: {order.paymentStatus}
                      </p>
                    </div>

                    <div className="w-full md:max-w-56">
                      <label className="mb-2 block text-sm font-semibold text-gray-700">
                        Update Order Status
                      </label>

                      <select
                        value={order.status}
                        disabled={updatingId === order._id}
                        onChange={(event) =>
                          updateStatus(order._id, event.target.value)
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm capitalize outline-none focus:border-green-600 disabled:opacity-50"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {updatingId === order._id && (
                        <p className="mt-2 text-xs text-green-700">
                          Updating...
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
