
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ShoppingBag,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

type PaymentResult = {
  success: boolean;
  paymentStatus?: string;
  orderStatus?: string;
  orderId?: string;
  total?: number;
  message?: string;
};

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<PaymentResult | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        setResult({
          success: false,
          message: "Please login to verify your payment.",
        });
        setLoading(false);
        return;
      }

      if (!sessionId) {
        setResult({
          success: false,
          message: "Payment session ID is missing.",
        });
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const data: PaymentResult = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Payment verification failed.");
        }

        setResult(data);

        if (data.paymentStatus === "paid") {
          localStorage.removeItem(
            (() => {
              const savedUser = localStorage.getItem("greenbasket-user");

              try {
                const user = savedUser ? JSON.parse(savedUser) : null;
                const userId = user?.email || user?._id || user?.id;

                return userId
                  ? `greenbasket-cart-${String(userId).trim().toLowerCase()}`
                  : "greenbasket-cart-guest";
              } catch {
                return "greenbasket-cart-guest";
              }
            })()
          );

          window.dispatchEvent(new Event("greenbasket-update"));
        }
      } catch (error) {
        setResult({
          success: false,
          message:
            error instanceof Error
              ? error.message
              : "Something went wrong.",
        });
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#f8faf7] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-lg sm:p-10">
        {loading ? (
          <>
            <Loader2 className="mx-auto h-16 w-16 animate-spin text-green-700" />
            <h1 className="mt-6 text-2xl font-bold text-gray-900">
              Verifying Your Payment
            </h1>
            <p className="mt-3 text-gray-500">
              Please wait while we confirm your payment.
            </p>
          </>
        ) : result?.success && result.paymentStatus === "paid" ? (
          <>
            <CheckCircle2 className="mx-auto h-20 w-20 text-green-600" />
            <h1 className="mt-6 text-3xl font-bold text-gray-900">
              Payment Successful!
            </h1>
            <p className="mt-3 text-gray-500">
              Thank you for shopping with GreenBasket. Your payment has been confirmed.
            </p>

            {result.orderId && (
              <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">
                Order ID: {result.orderId}
              </p>
            )}

            {typeof result.total === "number" && (
              <p className="mt-2 text-lg font-bold text-gray-900">
                Total: ৳{result.total.toLocaleString("en-BD")}
              </p>
            )}

            <Link
              href="/dashboard/customer/orders"
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
            >
              <ShoppingBag size={19} />
              View My Orders
            </Link>
          </>
        ) : (
          <>
            <XCircle className="mx-auto h-20 w-20 text-red-500" />
            <h1 className="mt-6 text-3xl font-bold text-gray-900">
              Payment Not Confirmed
            </h1>
            <p className="mt-3 text-gray-500">
              {result?.message ||
                "Your payment has not been confirmed yet. Please check your orders."}
            </p>

            <Link
              href="/dashboard/customer/orders"
              className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
            >
              View My Orders
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[75vh] items-center justify-center">
          <p className="text-lg font-semibold text-green-700">
            Loading payment details...
          </p>
        </main>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
