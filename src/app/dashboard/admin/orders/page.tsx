
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  ShoppingBag,
  Package,
  Search,
  Calendar,
  User,
  MapPin,
  Phone,
  Mail,
  Loader2,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

interface OrderItem {
  name: string;
  image?: string;
  price: number;
  quantity: number;
  unit?: string;
}

interface Customer {
  name?: string;
  email?: string;
}

interface Order {
  _id: string;
  customer?: Customer;
  items: OrderItem[];
  deliveryAddress: string;
  phone: string;
  city?: string;
  postalCode?: string;
  subtotal: number;
  deliveryFee: number;
  discountAmount?: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatus;
  createdAt: string;
}

// Used for filtering orders (includes pending)
const statuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

// Backend-supported statuses for admin updates
const updateStatuses: OrderStatus[] = [
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-indigo-100 text-indigo-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        toast.error("Please login as admin");
        return;
      }

      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load orders");
      }

      setOrders(data.orders || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load orders"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (
    orderId: string,
    status: OrderStatus
  ) => {
    try {
      setUpdatingId(orderId);

      const token = localStorage.getItem("greenbasket-token");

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
        throw new Error(data.message || "Status update failed");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? { ...order, status }
            : order
        )
      );

      toast.success("Order status updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update order"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesFilter =
      filter === "all" || order.status === filter;

    const query = search.toLowerCase();

    const matchesSearch =
      order._id.toLowerCase().includes(query) ||
      order.customer?.name?.toLowerCase().includes(query) ||
      order.customer?.email?.toLowerCase().includes(query) ||
      order.phone.includes(query);

    return matchesFilter && matchesSearch;
  });

  const formatCurrency = (amount: number) =>
    `৳${(amount || 0).toLocaleString("en-BD", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const counts = {
    all: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    processing: orders.filter((o) =>
      ["confirmed", "processing", "shipped"].includes(o.status)
    ).length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F8FAF7]">
        <Loader2 className="h-9 w-9 animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full bg-[#F8FAF7] px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard/admin"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700"
            >
              <ArrowLeft size={16} />
              Back to Admin Dashboard
            </Link>

            <h1 className="text-3xl font-bold text-gray-900">
              Manage Orders
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View all customer orders and manage their status.
            </p>
          </div>

          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            {
              label: "Total Orders",
              value: counts.all,
              icon: ShoppingBag,
              color: "text-green-700",
            },
            {
              label: "Pending",
              value: counts.pending,
              icon: Clock,
              color: "text-amber-600",
            },
            {
              label: "Processing",
              value: counts.processing,
              icon: Package,
              color: "text-blue-600",
            },
            {
              label: "Delivered",
              value: counts.delivered,
              icon: CheckCircle,
              color: "text-green-600",
            },
            {
              label: "Cancelled",
              value: counts.cancelled,
              icon: XCircle,
              color: "text-red-600",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <Icon className={`mb-3 h-6 w-6 ${stat.color}`} />
                <p className="text-sm text-gray-500">{stat.label}</p>
                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID, customer, email or phone..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-4 text-sm outline-none focus:border-green-600"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600"
          >
            <option value="all">All Orders</option>
        {updateStatuses.map((status) => (
  <option key={status} value={status}>
    {status}
  </option>
))}
          </select>
        </div>

        <div className="space-y-5">
          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
              <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-gray-300" />
              <h3 className="text-lg font-bold text-gray-800">
                No orders found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <section
                key={order._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                      Order ID
                    </p>
                    <h3 className="mt-1 font-bold text-gray-900">
                      #{order._id.slice(-8).toUpperCase()}
                    </h3>
                    <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                      <Calendar size={13} />
                      {new Date(order.createdAt).toLocaleString("en-BD")}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusStyles[order.status]}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="grid gap-6 p-5 lg:grid-cols-[1.4fr_1fr]">
                  <div>
                    <h4 className="mb-4 font-bold text-gray-800">
                      Order Items
                    </h4>

                    <div className="space-y-3">
                      {order.items.map((item, index) => (
                        <div
                          key={`${item.name}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 p-3"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-800">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Quantity: {item.quantity}
                              {item.unit ? ` • ${item.unit}` : ""}
                            </p>
                          </div>

                          <p className="shrink-0 font-bold text-gray-900">
                            {formatCurrency(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="mb-3 font-bold text-gray-800">
                        Customer Information
                      </h4>

                      <div className="space-y-2 text-sm text-gray-600">
                        <p className="flex items-center gap-2">
                          <User size={15} />
                          {order.customer?.name || "Customer"}
                        </p>

                        {order.customer?.email && (
                          <p className="flex items-center gap-2 break-all">
                            <Mail size={15} />
                            {order.customer.email}
                          </p>
                        )}

                        <p className="flex items-center gap-2">
                          <Phone size={15} />
                          {order.phone}
                        </p>

                        <p className="flex items-start gap-2">
                          <MapPin size={15} className="mt-0.5 shrink-0" />
                          <span>
                            {order.deliveryAddress}
                            {order.city ? `, ${order.city}` : ""}
                            {order.postalCode ? ` - ${order.postalCode}` : ""}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-green-50 p-4">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Subtotal</span>
                        <span>{formatCurrency(order.subtotal)}</span>
                      </div>

                      <div className="mt-2 flex justify-between text-sm text-gray-600">
                        <span>Delivery Fee</span>
                        <span>{formatCurrency(order.deliveryFee)}</span>
                      </div>

                      {!!order.discountAmount && (
                        <div className="mt-2 flex justify-between text-sm text-green-700">
                          <span>Discount</span>
                          <span>
                            -{formatCurrency(order.discountAmount)}
                          </span>
                        </div>
                      )}

                      <div className="mt-3 flex justify-between border-t border-green-200 pt-3 font-bold text-gray-900">
                        <span>Order Total</span>
                        <span>{formatCurrency(order.total)}</span>
                      </div>

                      <p className="mt-3 text-xs text-gray-600">
                        Payment:{" "}
                        <span className="font-semibold capitalize">
                          {order.paymentMethod.replaceAll("_", " ")}
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-gray-600">
                        Payment Status:{" "}
                        <span className="font-semibold capitalize">
                          {order.paymentStatus}
                        </span>
                      </p>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-gray-800">
                        Update Order Status
                      </label>

                      <div className="relative">
                        <select
                          value={order.status}
                          disabled={updatingId === order._id}
                          onChange={(e) =>
                            updateStatus(
                              order._id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium capitalize outline-none focus:border-green-600 disabled:opacity-50"
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {updatingId === order._id && (
                          <Loader2 className="absolute right-10 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-green-700" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
