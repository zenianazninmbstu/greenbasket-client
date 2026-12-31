
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  ClipboardList,
  Package,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  total: number;
  status: string;
  paymentStatus: string;
  deliveryAddress: string;
  city: string;
  phone: string;
  createdAt: string;
  customerName?: string;
  user?: { name?: string; email?: string };
  customer?: { name?: string; email?: string };
}

const statuses = [
  "pending",
  "confirmed",
  "processing",
  "ready_for_delivery",
  "out_for_delivery",
  "shipped",
  "delivered",
  "cancelled",
];

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready_for_delivery: "Ready for Delivery",
  out_for_delivery: "Out for Delivery",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState("");

  const getToken = () => localStorage.getItem("greenbasket-token");

  const fetchOrders = async () => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      setRefreshing(true);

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
        error instanceof Error ? error.message : "Failed to load orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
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
        throw new Error(data.message || "Could not update order status.");
      }

      toast.success("Order status updated successfully.");
      await fetchOrders();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const pendingCount = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const completedCount = orders.filter(
    (order) => order.status === "delivered"
  ).length;

  return (
    <main className="min-h-[60vh] bg-[#f6f8f5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/manager"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <section className="mb-8 rounded-2xl bg-gradient-to-r from-[#174c35] to-[#26754a] p-6 text-white shadow-sm sm:p-8">
          <p className="text-sm font-medium text-green-100">
            Store Management
          </p>
          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Manage Orders
          </h1>
          <p className="mt-2 text-sm text-green-50/80">
            View incoming orders from your store and update their status.
          </p>
        </section>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <ClipboardList className="mb-3 text-green-700" size={25} />
            <p className="text-sm text-gray-500">Total Orders</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {orders.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <Package className="mb-3 text-orange-500" size={25} />
            <p className="text-sm text-gray-500">Pending Orders</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <Truck className="mb-3 text-teal-600" size={25} />
            <p className="text-sm text-gray-500">Completed Orders</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {completedCount}
            </h2>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Incoming Orders
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Orders containing products from your store.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white py-20 text-center text-gray-500">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
            <Package className="mx-auto mb-4 text-gray-300" size={45} />
            <h2 className="text-xl font-bold text-gray-800">
              No orders found
            </h2>
            <p className="mt-2 text-gray-500">
              New customer orders for your store will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const customer =
                order.customerName ||
                order.user?.name ||
                order.customer?.name ||
                "Customer";

              return (
                <article
                  key={order._id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                    <div>
                      <p className="text-xs text-gray-400">Order Number</p>
                      <h3 className="font-bold text-gray-900">
                        #{order._id.slice(-8).toUpperCase()}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                      {statusLabels[order.status] || order.status}
                    </span>
                  </div>

                  <div className="grid gap-6 py-5 md:grid-cols-2">
                    <div>
                      <h4 className="mb-3 font-semibold text-gray-800">
                        Customer Information
                      </h4>

                      <p className="text-sm text-gray-700">
                        Name: {customer}
                      </p>

                      {(order.user?.email || order.customer?.email) && (
                        <p className="mt-1 text-sm text-gray-600">
                          Email: {order.user?.email || order.customer?.email}
                        </p>
                      )}

                      <p className="mt-1 text-sm text-gray-600">
                        Phone: {order.phone || "Not provided"}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        Address: {order.deliveryAddress}, {order.city}
                      </p>
                    </div>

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
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-5 border-t border-gray-100 pt-5">
                    <div>
                      <p className="text-xs text-gray-400">Total Amount</p>
                      <p className="mt-1 text-2xl font-bold text-green-700">
                        ৳{Number(order.total || 0).toFixed(2)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Payment Status: {order.paymentStatus || "Unknown"}
                      </p>
                    </div>

                    <div className="w-full sm:max-w-60">
                      <label className="mb-2 block text-sm font-semibold text-gray-700">
                        Update Order Status
                      </label>

                      <select
                        value={order.status}
                        disabled={updatingId === order._id}
                        onChange={(event) =>
                          updateStatus(order._id, event.target.value)
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-600 disabled:opacity-50"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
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
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
