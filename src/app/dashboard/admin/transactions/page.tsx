"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  Search,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  Receipt,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";

type Transaction = {
  orderNumber: string;
  transactionId: string;
  customer: {
    name?: string;
    email?: string;
  } | null;
  amount: number;
  paymentMethod: "cash_on_delivery" | "online";
  paymentStatus: "pending" | "paid" | "failed";
  createdAt: string;
};

type FilterStatus = "all" | "pending" | "paid" | "failed";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        toast.error("Please login first");
        window.location.href = "/login";
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "https://greenbasket-server-henna.vercel.app/api"}/admin/transactions?status=${filter}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load transactions");
      }

      setTransactions(result.transactions || []);
    } catch (error) {
      console.error("Transactions error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load transactions"
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filteredTransactions = transactions.filter((transaction) => {
    const searchValue = search.toLowerCase();

    return (
      transaction.orderNumber.toLowerCase().includes(searchValue) ||
      transaction.customer?.name?.toLowerCase().includes(searchValue) ||
      transaction.customer?.email?.toLowerCase().includes(searchValue)
    );
  });

  const formatAmount = (amount: number) =>
    `৳${amount.toLocaleString("en-BD")}`;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const statusStyle = (status: Transaction["paymentStatus"]) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-amber-100 text-amber-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const statusIcon = (status: Transaction["paymentStatus"]) => {
    switch (status) {
      case "paid":
        return <CheckCircle size={14} />;
      case "pending":
        return <Clock size={14} />;
      case "failed":
        return <XCircle size={14} />;
    }
  };

  const filters: { label: string; value: FilterStatus }[] = [
    { label: "All Transactions", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Paid", value: "paid" },
    { label: "Failed", value: "failed" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f8f5] p-4 sm:p-6 lg:p-8">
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
            <p className="text-sm font-medium text-green-700">
              GreenBasket / Administration
            </p>
            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              Manage Transactions
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Monitor customer payments and transaction records.
            </p>
          </div>

          <button
            onClick={fetchTransactions}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174c35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103a29] disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Total Transactions</p>
              <Receipt className="text-blue-600" size={21} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {loading ? "..." : transactions.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Paid Transactions</p>
              <CheckCircle className="text-green-600" size={21} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {loading
                ? "..."
                : transactions.filter((item) => item.paymentStatus === "paid").length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">Pending Transactions</p>
              <Clock className="text-amber-600" size={21} />
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              {loading
                ? "..."
                : transactions.filter((item) => item.paymentStatus === "pending").length}
            </h2>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Transaction History
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View and filter all customer payment records.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order or customer..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  filter === item.value
                    ? "bg-[#174c35] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-700"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <th className="px-4 py-4 font-semibold">Order Number</th>
                  <th className="px-4 py-4 font-semibold">Transaction ID</th>
                  <th className="px-4 py-4 font-semibold">Customer</th>
                  <th className="px-4 py-4 font-semibold">Amount</th>
                  <th className="px-4 py-4 font-semibold">Payment Method</th>
                  <th className="px-4 py-4 font-semibold">Payment Status</th>
                  <th className="px-4 py-4 font-semibold">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-sm text-gray-500"
                    >
                      Loading transactions...
                    </td>
                  </tr>
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center">
                      <CreditCard
                        size={36}
                        className="mx-auto text-gray-300"
                      />
                      <p className="mt-3 font-semibold text-gray-700">
                        No transactions found
                      </p>
                      <p className="mt-1 text-sm text-gray-400">
                        No records match your current search or filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction.orderNumber}
                      className="transition hover:bg-green-50/40"
                    >
                      <td className="px-4 py-4 text-xs font-semibold text-gray-700">
                        #{transaction.orderNumber.slice(-8).toUpperCase()}
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-500">
                        {transaction.transactionId}
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-sm font-semibold text-gray-800">
                          {transaction.customer?.name || "Unknown Customer"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {transaction.customer?.email || "No email"}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm font-bold text-gray-900">
                        {formatAmount(transaction.amount)}
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600">
                        {transaction.paymentMethod === "online"
                          ? "Online Payment"
                          : "Cash on Delivery"}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(
                            transaction.paymentStatus
                          )}`}
                        >
                          {statusIcon(transaction.paymentStatus)}
                          {transaction.paymentStatus}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-500">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(transaction.createdAt)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-500">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </div>
        </div>
      </div>
    </div>
  );
}