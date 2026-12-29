
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingBag,
  CreditCard,
  TrendingUp,
  Menu,
  X,
  Leaf,
  LogOut,
  ArrowUpRight,
  Clock,
  CheckCircle,
  Truck,
  AlertCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { toast } from "sonner";

type Stats = {
  totalCustomers: number;
  totalManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://greenbasket-server-henna.vercel.app/api";

const navigation = [
  { name: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { name: "Manage Products", href: "/dashboard/admin/products", icon: Package },
  { name: "Manage Users", href: "/dashboard/admin/users", icon: Users },
  { name: "Manage Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
  { name: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
];

const COLORS = ["#f59e0b", "#16a34a", "#64748b"];

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState<Stats>({
    totalCustomers: 0,
    totalManagers: 0,
    totalStores: 0,
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        toast.error("Please login first");
        router.replace("/login");
        return;
      }

      try {
        const authResponse = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const authData = await authResponse.json();

        if (!authResponse.ok || authData.user?.role !== "admin") {
          toast.error("Access denied. Admin permission required.");
          localStorage.removeItem("greenbasket-token");
          router.replace("/login");
          return;
        }

        const statsResponse = await fetch(`${API_URL}/admin/stats`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const statsData = await statsResponse.json();

        if (!statsResponse.ok) {
          throw new Error(
            statsData.message || "Could not load dashboard statistics"
          );
        }

        if (statsData.success && statsData.stats) {
          setStats(statsData.stats);
        }
      } catch (error) {
        console.error("Dashboard error:", error);
        toast.error("Could not load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, [router]);

  const statCards = [
    {
      title: "Total Customers",
      value: stats.totalCustomers.toLocaleString("en-BD"),
      icon: Users,
      color: "bg-blue-50 text-blue-600",
      description: "Registered customers",
    },
    {
      title: "Total Store Managers",
      value: stats.totalManagers.toLocaleString("en-BD"),
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
      description: "Registered store managers",
    },
    {
      title: "Total Stores",
      value: stats.totalStores.toLocaleString("en-BD"),
      icon: Leaf,
      color: "bg-teal-50 text-teal-600",
      description: "Stores with registered products",
    },
    {
      title: "Total Products",
      value: stats.totalProducts.toLocaleString("en-BD"),
      icon: Package,
      color: "bg-purple-50 text-purple-600",
      description: "All registered products",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders.toLocaleString("en-BD"),
      icon: ShoppingBag,
      color: "bg-orange-50 text-orange-600",
      description: "All customer orders",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders.toLocaleString("en-BD"),
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      description: "Orders awaiting processing",
    },
    {
      title: "Delivered Orders",
      value: stats.deliveredOrders.toLocaleString("en-BD"),
      icon: Truck,
      color: "bg-green-50 text-green-600",
      description: "Successfully delivered orders",
    },
    {
      title: "Total Revenue",
      value: `৳${stats.totalRevenue.toLocaleString("en-BD")}`,
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-700",
      description: "Revenue from successful payments",
    },
  ];

  const platformData = [
    { name: "Customers", total: stats.totalCustomers },
    { name: "Managers", total: stats.totalManagers },
    { name: "Stores", total: stats.totalStores },
    { name: "Products", total: stats.totalProducts },
    { name: "Orders", total: stats.totalOrders },
  ];

  const otherOrders = Math.max(
    0,
    stats.totalOrders - stats.pendingOrders - stats.deliveredOrders
  );

  const orderData = [
    { name: "Pending", value: stats.pendingOrders },
    { name: "Delivered", value: stats.deliveredOrders },
    { name: "Other statuses", value: otherOrders },
  ];

  const hasPlatformData = platformData.some((item) => item.total > 0);
  const hasOrderData = orderData.some((item) => item.value > 0);

  return (
   <div className="relative flex w-full items-stretch bg-[#f6f8f5]">
      {sidebarOpen && (
        <div
        className="fixed inset-x-0 top-20 bottom-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
       className={`fixed left-0 top-20 bottom-0 z-40 flex h-[calc(100dvh-5rem)] w-72 flex-col overflow-y-auto bg-[#123d2b] text-white shadow-xl transition-transform duration-300 lg:static lg:top-auto lg:bottom-auto lg:h-auto lg:min-h-full lg:shrink-0 lg:translate-x-0 ${
  sidebarOpen ? "translate-x-0" : "-translate-x-full"
}`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link href="/" className="flex items-center gap-2">
            <Leaf size={30} className="text-[#b8e4a5]" />
            <span className="text-2xl font-bold tracking-tight">
              GreenBasket
            </span>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={24} />
          </button>
        </div>

        <div className="px-6 py-7">
          <p className="text-xs font-semibold uppercase tracking-[2px] text-green-200">
            Administration
          </p>
          <h2 className="mt-2 text-lg font-semibold">Admin Panel</h2>
          <p className="mt-1 text-sm text-green-100/70">
            Manage your marketplace
          </p>
        </div>

        <nav className="flex-1 space-y-2 px-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/dashboard/admin";

            return (
              <Link
                key={item.name}
                href={item.href}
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

        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-green-50 hover:bg-white/10"
          >
            <LogOut size={19} />
            Back to Website
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 w-full">
       <header className="sticky top-20 z-20 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <div>
              <p className="text-sm text-gray-500">GreenBasket / Admin</p>
              <h1 className="text-lg font-bold text-gray-900 sm:text-xl">
                Dashboard Overview
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f3e5] font-bold text-[#174c35]">
              A
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                GreenBasket Admin
              </p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
          </div>
        </header>

        <div className="w-full p-4 sm:p-6 lg:p-8">
          <section className="mb-8 rounded-2xl bg-gradient-to-r from-[#174c35] to-[#26754a] p-6 text-white shadow-sm sm:p-8">
            <p className="text-sm font-medium text-green-100">
              Welcome back, Administrator!
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Manage GreenBasket
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-green-50/80">
              Monitor your marketplace, manage products and users, and keep
              track of customer orders from one place.
            </p>
          </section>

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Platform Statistics
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Overview of your marketplace performance
              </p>
            </div>
            {loading && (
              <span className="text-xs text-gray-500">Loading...</span>
            )}
          </div>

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
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon size={23} />
                    </div>
                    <ArrowUpRight size={19} className="text-gray-300" />
                  </div>

                  <p className="mt-5 text-sm font-medium text-gray-500">
                    {card.title}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-gray-900">
                    {loading ? "..." : card.value}
                  </h3>
                  <p className="mt-2 text-xs text-gray-400">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="mt-8 grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold text-gray-900">
                Platform Overview
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Customers, managers, stores, products and orders
              </p>

              <div className="mt-6 h-[300px] w-full">
                {loading ? (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400">
                    Loading chart...
                  </div>
                ) : hasPlatformData ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={platformData}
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
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="total"
                        name="Total"
                        fill="#26754a"
                        radius={[7, 7, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400">
                    No platform statistics available yet.
                  </div>
                )}
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold text-gray-900">
                Order Status
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Distribution of customer orders by status
              </p>

              <div className="mt-6 h-[300px] w-full">
                {loading ? (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400">
                    Loading chart...
                  </div>
                ) : hasOrderData ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={orderData.filter((item) => item.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        outerRadius={95}
                        innerRadius={55}
                        paddingAngle={3}
                        label
                      >
                        {orderData
                          .filter((item) => item.value > 0)
                          .map((item) => (
                            <Cell
                              key={item.name}
                              fill={
                                COLORS[
                                  orderData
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
                    No order data available yet.
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="mt-8 grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">
                Quick Management
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Frequently used admin sections
              </p>

              <div className="mt-5 space-y-3">
                {navigation.slice(1).map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      prefetch={false}
                      className="relative z-10 flex w-full cursor-pointer items-center justify-between rounded-xl border border-gray-100 p-4 transition hover:border-green-200 hover:bg-green-50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-green-50 p-2 text-[#174c35]">
                          <Icon size={20} />
                        </div>
                        <span className="text-sm font-semibold text-gray-700">
                          {item.name}
                        </span>
                      </div>
                      <ArrowUpRight size={18} className="text-gray-400" />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900">
                Platform Status
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Important marketplace indicators
              </p>

              <div className="mt-6 space-y-5">
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-green-600" size={21} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Admin authentication
                    </p>
                    <p className="text-xs text-gray-500">
                      Admin login successful
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Package className="text-blue-600" size={21} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Product management
                    </p>
                    <p className="text-xs text-gray-500">
                      Management section ready for integration
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="text-orange-500" size={21} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Order monitoring
                    </p>
                    <p className="text-xs text-gray-500">
                      Order management section pending
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Truck className="text-purple-600" size={21} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Marketplace operations
                    </p>
                    <p className="text-xs text-gray-500">
                      Store manager operations
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <AlertCircle className="text-amber-500" size={21} />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Analytics integration
                    </p>
                    <p className="text-xs text-gray-500">
                      Live statistics connected with MongoDB
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <footer className="mt-8 pb-4 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} GreenBasket Admin Panel. All rights
            reserved.
          </footer>
        </div>
      </main>
    </div>
  );
}
