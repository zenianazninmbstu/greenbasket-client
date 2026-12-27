
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShoppingBag, Clock, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

interface OrderItem {
  _id?: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  unit: string;
}

interface Order {
  _id: string;
  items: OrderItem[];
  total: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  deliveryAddress: string;
  city: string;
  postalCode: string;
  createdAt: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        toast.error("Please login to view your orders.");
        window.location.href = "/login";
        return;
      }

      try {
        const response = await fetch(`${API_URL}/orders/my-orders`, {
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
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      case "shipped":
        return "bg-blue-100 text-blue-700";
      case "processing":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAF7] px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-green-700">
            My Account
          </p>
          <h1 className="text-3xl font-bold text-gray-900">
            My Orders
          </h1>
          <p className="mt-2 text-gray-500">
            Track and manage your grocery orders.
          </p>
        </div>

        {loading ? (
          <div className="py-24 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            <p className="mt-4 text-gray-500">Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <ShoppingBag className="mx-auto mb-4 h-14 w-14 text-green-600" />
            <h2 className="text-xl font-bold text-gray-900">
              No orders yet
            </h2>
            <p className="mt-2 text-gray-500">
              You have not placed any orders yet.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
            >
              Start Shopping <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5">
                  <div>
                    <p className="text-xs text-gray-400">Order ID</p>
                    <p className="font-semibold text-gray-800">
                      #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                      <Clock size={13} />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${getStatusColor(order.status)}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  {order.items.map((item, index) => (
                    <div
                      key={item._id || `${order._id}-${index}`}
                      className="flex items-center gap-4"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 rounded-xl bg-gray-100 object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.quantity} × {item.unit}
                        </p>
                      </div>

                      <p className="font-semibold text-gray-800">
                        ৳{(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 border-t border-gray-100 bg-gray-50 p-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-400">Delivery Address</p>
                    <p className="mt-1 text-sm text-gray-700">
                      {order.deliveryAddress}, {order.city},{" "}
                      {order.postalCode}
                    </p>
                    <p className="mt-3 text-xs text-gray-400">Payment</p>
                    <p className="mt-1 text-sm capitalize text-gray-700">
                      {order.paymentMethod.replaceAll("_", " ")} ·{" "}
                      {order.paymentStatus}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs text-gray-400">Order Total</p>
                    <p className="mt-1 text-2xl font-bold text-green-700">
                      ৳{order.total.toFixed(2)}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Including delivery fee
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 font-semibold text-green-700 hover:text-green-900"
          >
            <Package size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
