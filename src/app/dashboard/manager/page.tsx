
"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import Link from "next/link";
import {
  Package,
  RefreshCw,
  PackageCheck,
  AlertTriangle,
  XCircle,
  ClipboardList,
  Wallet,
  ShoppingBasket,
  Truck,
  LayoutDashboard,
  Menu,
  X,
  Leaf,
  LogOut,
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

const navigation = [
  {
    name: "Overview",
    href: "/dashboard/manager",
    icon: LayoutDashboard,
  },
  {
    name: "My Products",
    href: "/dashboard/manager/products/my-store",
    icon: Package,
  },
  {
  name: "Manage Orders",
href: "/dashboard/manager/orders",
icon: ClipboardList,
  },
  {
    name: "My Profile",
    href: "/dashboard/manager/profile",
    icon: Wallet,
  },
];

export default function ManagerDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
        cache: "no-store",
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
        cache: "no-store",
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

    const inventoryData = [
    { name: "Available", value: stats?.availableProducts ?? 0 },
    { name: "Low Stock", value: stats?.lowStockProducts ?? 0 },
    { name: "Out of Stock", value: stats?.outOfStockProducts ?? 0 },
  ];

  const orderChartData = [
    { name: "Pending", value: stats?.pendingOrders ?? 0 },
    { name: "Completed", value: stats?.completedOrders ?? 0 },
    {
      name: "Other",
      value: Math.max(
        (stats?.totalOrders ?? 0) -
          (stats?.pendingOrders ?? 0) -
          (stats?.completedOrders ?? 0),
        0
      ),
    },
  ];

  const chartColors = ["#f59e0b", "#16a34a", "#64748b"];

  return (
    <div className="relative flex w-full items-stretch bg-[#f6f8f5]">

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-x-0 top-20 bottom-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Manager Sidebar */}
      <aside
className={`fixed left-0 top-20 bottom-0 z-40 flex h-[calc(100dvh-5rem)] w-72 flex-col overflow-y-auto bg-[#123d2b] text-white shadow-xl transition-transform duration-300 lg:static lg:top-auto lg:bottom-auto lg:h-auto lg:min-h-full lg:shrink-0 lg:translate-x-0 ${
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
            Store Management
          </p>

          <h2 className="mt-2 text-lg font-semibold">
            Manager Panel
          </h2>

          <p className="mt-1 text-sm text-green-100/70">
            Manage your store operations
          </p>
        </div>

        {/* Sidebar Navigation */}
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
          >
            <LogOut size={19} />
            Back to Website
          </Link>
        </div>
      </aside>

      {/* Main Dashboard Content */}
      <main className="min-w-0 flex-1 w-full">

        {/* Dashboard Header */}
        <header className="sticky top-20 z-20 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-5 shadow-sm sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <div>
              <p className="text-sm text-gray-500">
                GreenBasket / Manager
              </p>

              <h1 className="text-lg font-bold text-gray-900 sm:text-xl">
                Dashboard Overview
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f3e5] font-bold text-[#174c35]">
              M
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                GreenBasket Manager
              </p>

              <p className="text-xs text-gray-500">
                Store Manager
              </p>
            </div>
          </div>
        </header>

        <div className="w-full p-4 sm:p-6 lg:p-8">

          {/* Welcome Section */}
          <section className="mb-8 rounded-2xl bg-gradient-to-r from-[#174c35] to-[#26754a] p-6 text-white shadow-sm sm:p-8">
            <p className="text-sm font-medium text-green-100">
              Welcome back, Store Manager!
            </p>

            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Manage Your Store
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-green-50/80">
              Monitor your products, manage customer orders, and track
              your store sales from one place.
            </p>
          </section>

          {/* Statistics Heading */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Store Statistics
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Overview of your store performance
              </p>
            </div>

            <button
              onClick={refreshDashboard}
              disabled={statsLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={statsLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Statistics Cards */}
          <section className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.bg}`}
                    >
                      <Icon size={23} className={card.color} />
                    </div>
                  </div>

                  <p className="mt-5 text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h3 className="mt-1 text-2xl font-bold text-gray-900">
                    {statsLoading
                      ? "..."
                      : card.value === undefined
                        ? "0"
                        : card.isCurrency
                          ? `৳${card.value.toLocaleString("en-BD", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`
                          : card.value.toLocaleString("en-BD")}
                  </h3>
                </div>
              );
            })}
          </section>

        {/* Dashboard Charts */}
<section className="mt-8 grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
  {/* Inventory Bar Chart */}
  <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
    <h3 className="text-lg font-bold text-gray-900">
      Product Inventory Overview
    </h3>

    <p className="mt-1 text-sm text-gray-500">
      Current stock status of your products
    </p>

    <div className="mt-6 h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={inventoryData}
          margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11 }}
            interval={0}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11 }}
          />
          <Tooltip />
          <Bar
            dataKey="value"
            name="Total"
            fill="#26754a"
            radius={[7, 7, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>

  {/* Order Status Donut Chart */}
  <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
    <h3 className="text-lg font-bold text-gray-900">
      Order Status Overview
    </h3>

    <p className="mt-1 text-sm text-gray-500">
      Distribution of your store orders
    </p>

    <div className="mt-6 h-[300px] w-full">
      {orderChartData.some((item) => item.value > 0) ? (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={orderChartData.filter((item) => item.value > 0)}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="45%"
              outerRadius={95}
              innerRadius={55}
              paddingAngle={3}
              label
            >
              {orderChartData
                .filter((item) => item.value > 0)
                .map((item) => (
                  <Cell
                    key={item.name}
                    fill={
                      chartColors[
                        orderChartData
                          .filter((entry) => entry.value > 0)
                          .findIndex(
                            (entry) => entry.name === item.name
                          )
                      ]
                    }
                  />
                ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-gray-400">
          No order data available
        </div>
      )}
    </div>
  </div>
</section>

          {/* Manage Orders */}
          <section id="orders" className="mt-10 scroll-mt-24">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-gray-900">
                Manage Orders
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                View customer orders and update their status.
              </p>
            </div>

            {loading ? (
              <div className="rounded-2xl bg-white py-20 text-center text-gray-500">
                Loading orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
                <Package
                  className="mx-auto mb-4 text-gray-300"
                  size={45}
                />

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
                        <p className="text-xs text-gray-400">
                          Order ID
                        </p>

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
                          <p className="text-xs text-gray-400">
                            Order Total
                          </p>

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
          </section>

          {/* Dashboard Footer */}
          <footer className="mt-8 pb-4 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} GreenBasket Manager Panel. All
            rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
}
