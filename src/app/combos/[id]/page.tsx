
"use client";

import { use, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { getCartStorageKey } from "@/lib/cart";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Package,
  ShoppingCart,
  Sparkles,
  Truck,
  ShieldCheck,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

type Product = {
  _id: string;
  name: string;
  category: string;
  description?: string;
  price: number;
  originalPrice?: number;
  stock: number;
  unit: string;
  image: string;
  store?: string | {
    storeName?: string;
    name?: string;
  };
};

type CartItem = {
  id: string;
  name: string;
  category: string;
  store: string;
  unit: string;
  price: number;
  image: string;
  quantity: number;
  stock?: number;
};

export default function ComboDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchComboProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const productIds = id.split("-").filter(Boolean);

        if (!productIds.length) {
          throw new Error("Invalid combo.");
        }

        const results = await Promise.all(
          productIds.map(async (productId) => {
            const response = await fetch(
              `${API_URL}/products/${productId}`
            );

            if (!response.ok) {
              throw new Error("Unable to load combo products.");
            }

            const data = await response.json();

            if (!data.success || !data.product) {
              throw new Error(
                data.message || "Combo product not found."
              );
            }

            return data.product as Product;
          })
        );

        if (!cancelled) {
          setProducts(results);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchComboProducts();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const comboTotal = products.reduce(
    (sum, product) => sum + product.price,
    0
  );

  const originalTotal = products.reduce(
    (sum, product) =>
      sum + (product.originalPrice || product.price),
    0
  );

  const savings = originalTotal - comboTotal;

  const discount =
    originalTotal > 0
      ? (savings / originalTotal) * 100
      : 0;

  const comboName = products
    .map((product) => product.name)
    .join(" + ");

  const handleAddComboToCart = () => {
    if (!products.length) return;

    if (products.some((product) => product.stock < 1)) {
      toast.error("Some combo products are out of stock.");
      return;
    }

    try {
      setAdding(true);

      const cartKey = getCartStorageKey();
      const savedCart = localStorage.getItem(cartKey);

      let cart: CartItem[] = savedCart
        ? JSON.parse(savedCart)
        : [];

      if (!Array.isArray(cart)) {
        cart = [];
      }

      for (const product of products) {
        const existingItem = cart.find(
          (item) => String(item.id) === String(product._id)
        );

        if (
          existingItem &&
          existingItem.quantity + 1 > product.stock
        ) {
          toast.error(`Not enough stock for ${product.name}.`);
          return;
        }
      }

      products.forEach((product) => {
        const existingItem = cart.find(
          (item) => String(item.id) === String(product._id)
        );

        if (existingItem) {
          existingItem.quantity += 1;
        } else {
          const storeName =
            typeof product.store === "object" && product.store
              ? product.store.storeName ||
                product.store.name ||
                "GreenBasket Store"
              : product.store || "GreenBasket Store";

          cart.push({
            id: product._id,
            name: product.name,
            category: product.category,
            store: storeName,
            unit: product.unit,
            price: product.price,
            image: product.image,
            quantity: 1,
            stock: product.stock,
          });
        }
      });

      localStorage.setItem(cartKey, JSON.stringify(cart));

      window.dispatchEvent(new Event("greenbasket-update"));

      toast.success("Combo products added to your cart!");
    } catch {
      toast.error("Unable to add combo. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F7FAF3] px-4">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading combo details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !products.length) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F7FAF3] px-4">
        <div className="max-w-md text-center">
          <Package size={52} className="mx-auto text-gray-400" />

          <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
            Combo Not Found
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            {error || "Sorry, this combo is not available."}
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-900"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7FAF3]">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="transition hover:text-green-700">
            Home
          </Link>
          <span>/</span>
          <Link href="/" className="transition hover:text-green-700">
            Combo Deals
          </Link>
          <span>/</span>
          <span className="font-semibold text-green-800">
            Combo Details
          </span>
        </div>
      </div>

      {/* Combo Details */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-10">

          {/* LEFT: Combo Images */}
          <motion.div
  initial={{ opacity: 0, x: -30 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ duration: 0.6 }}
  className="relative overflow-hidden rounded-3xl border border-green-100 bg-white p-4 shadow-sm sm:p-7"
>
            <div className="absolute left-6 top-6 z-10 flex items-center gap-2 rounded-full bg-green-800 px-4 py-2 text-xs font-extrabold tracking-wide text-white shadow">
              <Sparkles size={14} />
              EXCLUSIVE COMBO
            </div>

            {discount > 0 && (
              <div className="absolute right-6 top-6 z-10 rounded-full bg-orange-500 px-4 py-2 text-xs font-extrabold text-white shadow">
                SAVE {discount.toFixed(1)}%
              </div>
            )}

            <div
              className={`grid min-h-[300px] gap-3 pt-12 sm:min-h-[430px] ${
                products.length === 2
                  ? "grid-cols-2"
                  : products.length === 3
                    ? "grid-cols-2 sm:grid-cols-3"
                    : "grid-cols-2"
              }`}
            >
              {products.map((product) => (
                <div
                  key={product._id}
                  className="flex min-w-0 items-center justify-center overflow-hidden rounded-2xl bg-[#F4F8EF] p-3"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-64 w-full object-contain transition-transform duration-300 hover:scale-105"
                  />
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#F3F7ED] py-3 text-sm font-bold text-green-800">
              <Package size={17} />
              {products.length} Products Included
            </div>
            </motion.div>

          {/* RIGHT: Combo Information + Items Table */}



          <motion.div
  initial={{ opacity: 0, x: 30 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ duration: 0.6, delay: 0.15 }}
  className="flex min-w-0 flex-col"
>

            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-xs font-extrabold uppercase tracking-widest text-green-800">
              <Sparkles size={14} />
              GreenBasket Combo
            </span>

            <h1 className="mt-5 text-2xl font-extrabold leading-tight text-gray-900 sm:text-3xl lg:text-4xl">
              {comboName}
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">
              Enjoy these carefully selected grocery products together
              and save more with our exclusive combo deal.
            </p>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-green-100 bg-white p-5 sm:p-6">
              <span className="text-3xl font-extrabold text-green-800 sm:text-4xl">
                ৳{comboTotal.toLocaleString("en-BD")}
              </span>

              {savings > 0 && (
                <>
                  <span className="text-base font-semibold text-gray-400 line-through">
                    ৳{originalTotal.toLocaleString("en-BD")}
                  </span>

                  <span className="rounded-lg bg-green-50 px-3 py-2 text-sm font-bold text-green-800">
                    Save {discount.toFixed(1)}%
                  </span>
                </>
              )}
            </div>

            {/* Items Table - Right Side */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-200 px-4 py-4 sm:px-5">
                <h2 className="text-lg font-bold text-gray-900">
                  Items in This Combo
                  <span className="ml-2 text-sm font-medium text-gray-500">
                    ({products.length} products)
                  </span>
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[320px] text-left">
                  <thead className="bg-[#F3F7ED]">
                    <tr>
                      <th className="w-14 px-3 py-3 text-center text-xs font-bold text-gray-700 sm:w-16 sm:px-4 sm:text-sm">
                        SL
                      </th>
                      <th className="px-3 py-3 text-xs font-bold text-gray-700 sm:px-4 sm:text-sm">
                        Name
                      </th>
                      <th className="w-16 px-3 py-3 text-center text-xs font-bold text-gray-700 sm:w-20 sm:px-4 sm:text-sm">
                        Qty
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
  {products.map((product, index) => (
    <tr
      key={product._id}
      className="transition-colors hover:bg-[#F8FAF5]"
    >
      <td className="px-3 py-3 text-center text-xs text-gray-500 sm:px-4 sm:py-4 sm:text-sm">
        {index + 1}
      </td>

      <td className="px-3 py-3 text-xs font-semibold text-gray-800 sm:px-4 sm:py-4 sm:text-sm">
        {product.name} ({product.unit})
      </td>

      <td className="px-3 py-3 text-center text-xs font-semibold text-gray-700 sm:px-4 sm:py-4 sm:text-sm">
        1
      </td>
    </tr>
  ))}
</tbody>
                </table>
              </div>
            </div>

         

{/* Add Combo */}
<motion.button
  type="button"
  onClick={handleAddComboToCart}
  disabled={
    adding || products.some((product) => product.stock < 1)
  }
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.97 }}
  transition={{ duration: 0.2 }}
  className="mt-6 flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#365B0B] px-6 py-4 text-base font-extrabold text-white shadow-md transition-all duration-300 hover:bg-green-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
>
  <ShoppingCart size={20} />
  {adding ? "Adding Combo..." : "Add Combo to Cart"}
  <ArrowRight size={19} />
</motion.button>



            {/* Delivery Features */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 rounded-xl bg-white p-3 text-xs font-semibold text-gray-600 sm:text-sm">
                <Truck size={19} className="shrink-0 text-green-700" />
                Home Delivery
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-white p-3 text-xs font-semibold text-gray-600 sm:text-sm">
                <ShieldCheck size={19} className="shrink-0 text-green-700" />
                Quality Products
              </div>
            </div>
          </motion.div>
        </div>

        {/* Continue Shopping */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-green-800 transition hover:text-green-600"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}
