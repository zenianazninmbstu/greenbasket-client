
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingBag,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface OrderItem {
  product?: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
  unit?: string;
}

interface Order {
  _id: string;
  items: OrderItem[];
  total: number;
  subtotal?: number;
  deliveryFee?: number;
  status: string;
  paymentStatus: string;
  paymentMethod?: string;
  deliveryAddress?: string;
  phone?: string;
  city?: string;
  postalCode?: string;
  createdAt: string;
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [confirmOrder, setConfirmOrder] = useState<Order | null>(null);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        toast.error("Please login to view your orders");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "https://greenbasket-server-henna.vercel.app/api"}/orders/my-orders`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load orders");
      }

      setOrders(data.orders || []);
    } catch (error) {
      console.error("My orders error:", error);
      toast.error("Could not load your orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async () => {
    if (!confirmOrder) return;

    const orderId = confirmOrder._id;

    try {
      setCancellingId(orderId);

      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        toast.error("Please login first");
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "https://greenbasket-server-henna.vercel.app/api"}/orders/my-orders/${orderId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to cancel order");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, status: "cancelled" }
            : order
        )
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder((previousOrder) =>
          previousOrder
            ? { ...previousOrder, status: "cancelled" }
            : null
        );
      }

      toast.success("Order cancelled successfully!");
      setConfirmOrder(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not cancel order"
      );
    } finally {
      setCancellingId(null);
    }
  };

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

  const getPaymentStyle = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-green-700" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard/customer"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-800"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            My Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View and manage all your grocery orders.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <ShoppingBag className="text-blue-600" size={24} />
            <div>
              <p className="text-sm text-gray-500">Total Orders</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {orders.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <Clock className="text-yellow-600" size={24} />
            <div>
              <p className="text-sm text-gray-500">Pending Orders</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {orders.filter((order) => order.status === "pending").length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-600" size={24} />
            <div>
              <p className="text-sm text-gray-500">Delivered Orders</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {orders.filter((order) => order.status === "delivered").length}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
          <Package size={52} className="mx-auto text-gray-300" />

          <h2 className="mt-4 text-xl font-bold text-gray-800">
            No orders found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            You have not placed any grocery orders yet.
          </p>

          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            <ShoppingBag size={17} />
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order._id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    Order ID
                  </p>

                  <h3 className="mt-1 font-bold text-gray-900">
                    #{order._id.slice(-8).toUpperCase()}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getPaymentStyle(
                      order.paymentStatus
                    )}`}
                  >
                    Payment: {order.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div className="space-y-3">
                  {order.items.map((item, index) => (
                    <div
                      key={`${order._id}-${item.product || item.name}-${index}`}
                      className="flex items-center gap-3"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-14 w-14 rounded-xl border border-gray-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100">
                          <Package className="text-gray-400" size={23} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-semibold text-gray-800">
                          {item.name}
                        </h4>

                        <p className="mt-1 text-xs text-gray-500">
                          {item.quantity} × ৳{item.price.toLocaleString()}
                          {item.unit ? ` / ${item.unit}` : ""}
                        </p>
                      </div>

                      <p className="text-sm font-bold text-gray-800">
                        ৳{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-gray-500">
                      {order.items.length} product types
                    </p>

                    <p className="mt-1 text-xl font-bold text-green-700">
                      ৳{order.total.toLocaleString()}
                    </p>

                    <p className="mt-1 text-xs capitalize text-gray-500">
                      {order.paymentMethod?.replaceAll("_", " ") || "Payment"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="rounded-xl border border-green-700 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50"
                    >
                      View Details
                    </button>

                    {order.status === "pending" &&
                      order.paymentStatus !== "paid" && (
                        <button
                          type="button"
                          onClick={() => setConfirmOrder(order)}
                          disabled={cancellingId === order._id}
                          className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                        >
                          Cancel Order
                        </button>
                      )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Order Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Order #{selectedOrder._id.slice(-8).toUpperCase()}
            </p>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between gap-3">
                <span className="text-sm text-gray-500">Order Status</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(selectedOrder.status)}`}>
                  {selectedOrder.status}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-sm text-gray-500">Payment Status</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getPaymentStyle(selectedOrder.paymentStatus)}`}>
                  {selectedOrder.paymentStatus}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-sm text-gray-500">Payment Method</span>
                <span className="text-sm font-medium capitalize text-gray-800">
                  {selectedOrder.paymentMethod?.replaceAll("_", " ") || "N/A"}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-sm text-gray-500">Order Date</span>
                <span className="text-sm font-medium text-gray-800">
                  {new Date(selectedOrder.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="mb-3 font-semibold text-gray-800">
                  Delivery Information
                </h3>

                <p className="flex items-start gap-2 text-sm text-gray-600">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-green-700" />
                  {[
                    selectedOrder.deliveryAddress,
                    selectedOrder.city,
                    selectedOrder.postalCode,
                  ].filter(Boolean).join(", ") || "Not available"}
                </p>

                <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={16} className="text-green-700" />
                  {selectedOrder.phone || "Not available"}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="mb-3 font-semibold text-gray-800">
                  Order Summary
                </h3>

                {selectedOrder.items.map((item, index) => (
                  <div
                    key={`${item.name}-${index}`}
                    className="flex justify-between gap-3 py-2 text-sm"
                  >
                    <span className="text-gray-600">
                      {item.name} × {item.quantity}
                    </span>

                    <span className="font-semibold text-gray-800">
                      ৳{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}

                <div className="mt-3 flex justify-between border-t border-gray-100 pt-3">
                  <span className="font-bold text-gray-800">Total</span>
                  <span className="text-lg font-bold text-green-700">
                    ৳{selectedOrder.total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="mt-6 w-full rounded-xl bg-green-700 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {confirmOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <XCircle className="text-red-600" size={28} />
            </div>

            <h2 className="mt-4 text-center text-xl font-bold text-gray-900">
              Cancel Order?
            </h2>

            <p className="mt-2 text-center text-sm text-gray-500">
              Are you sure you want to cancel order #
              {confirmOrder._id.slice(-8).toUpperCase()}?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmOrder(null)}
                disabled={cancellingId !== null}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Keep Order
              </button>

              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancellingId !== null}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {cancellingId ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
