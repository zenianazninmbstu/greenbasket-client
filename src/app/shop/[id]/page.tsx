
"use client";

import { use, useEffect, useState } from "react";
import { getCartStorageKey } from "@/lib/cart";

import Link from "next/link";
import {
  ArrowLeft,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Leaf,
  Package,
} from "lucide-react";
import { toast } from "sonner";

const API_URL = "http://localhost:5000/api";

type Product = {
  _id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  originalPrice?: number;
  stock: number;
  unit: string;
  image: string;
  store: string;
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
};

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products/${id}`);

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Product not found."
              : "Unable to load product."
          );
        }

        const data = await response.json();

        if (!data.success || !data.product) {
          throw new Error(data.message || "Product not found.");
        }

        setProduct(data.product);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) {
      toast.error("This product is unavailable.");
      return;
    }

    try {
      const cartKey = getCartStorageKey();
      const savedCart = localStorage.getItem(cartKey);
      const cart: CartItem[] = savedCart ? JSON.parse(savedCart) : [];

      const existingItem = cart.find(
        (item) => item.id === product._id
      );

      const currentQuantity = existingItem?.quantity || 0;

      if (currentQuantity + quantity > product.stock) {
        toast.error("You cannot add more than the available stock.");
        return;
      }

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.push({
          id: product._id,
          name: product.name,
          category: product.category,
          store: "GreenBasket Store",
          unit: product.unit,
          price: product.price,
          image: product.image,
          quantity,
        });
      }

      localStorage.setItem(cartKey, JSON.stringify(cart));
      window.dispatchEvent(new Event("greenbasket-update"));

      toast.success(`${product.name} added to cart!`);
    } catch {
      toast.error("Unable to add product. Please try again.");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAF7] px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-[#174C3C]" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading product details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAF7] px-4">
        <div className="text-center">
          <Package className="mx-auto text-gray-400" size={48} />

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Product Not Found
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            {error || "Sorry, this product is not available."}
          </p>

          <Link
            href="/shop"
            className="mt-6 inline-flex rounded-lg bg-[#174C3C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#10392D]"
          >
            Back to Shop
          </Link>
        </div>
      </main>
    );
  }

  const oldPrice = product.originalPrice || 0;

  const discount =
    oldPrice > product.price
      ? Math.round(((oldPrice - product.price) / oldPrice) * 100)
      : 0;

  return (
    <main className="min-h-screen bg-[#F8FAF7] px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#174C3C] transition hover:text-[#39815F]"
        >
          <ArrowLeft size={18} />
          Back to Shop
        </Link>

        <div className="grid gap-9 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-7 lg:grid-cols-2 lg:gap-12 lg:p-10">
          <div className="relative min-h-[280px] overflow-hidden rounded-2xl bg-gray-100 sm:min-h-[420px]">
            <img
  src={product.image}
  alt={product.name}
  className="absolute inset-0 h-full w-full object-cover"
  onError={(event) => {
    event.currentTarget.src =
      "https://images.unsplash.com/photo-1590502593747-42a996133562?w=900&q=90";
  }}
/>

            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-[#174C3C] px-4 py-2 text-sm font-bold text-white">
                {discount}% OFF
              </span>
            )}
          </div>

          <div className="flex flex-col justify-center py-2">
            <span className="w-fit rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-[#39815F]">
              {product.category}
            </span>

            <h1 className="mt-5 text-3xl font-bold leading-tight text-gray-900 sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Sold by{" "}
              <span className="font-semibold text-gray-700">
                GreenBasket Store
              </span>
            </p>

            <p className="mt-6 text-sm leading-7 text-gray-600">
              {product.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-[#174C3C]">
                ৳{product.price}
              </span>

              {oldPrice > product.price && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    ৳{oldPrice}
                  </span>

                  <span className="rounded-md bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <div className="mt-5 flex items-center gap-2 text-sm">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  product.stock > 0 ? "bg-green-500" : "bg-red-500"
                }`}
              />

              <span
                className={
                  product.stock > 0
                    ? "font-medium text-green-700"
                    : "font-medium text-red-600"
                }
              >
                {product.stock > 0
                  ? `${product.stock} items available`
                  : "Currently out of stock"}
              </span>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Unit: {product.unit}
            </p>

            {product.stock > 0 && (
              <div className="mt-6 flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-700">
                  Quantity
                </span>

                <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-2 py-1.5">
                  <button
                    onClick={() =>
                      setQuantity((current) => Math.max(1, current - 1))
                    }
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100"
                  >
                    −
                  </button>

                  <span className="min-w-5 text-center text-sm font-semibold">
                    {quantity}
                  </span>

                  <button
                    onClick={() =>
                      setQuantity((current) =>
                        Math.min(product.stock, current + 1)
                      )
                    }
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="mt-8 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#174C3C] px-6 text-sm font-semibold text-white transition hover:bg-[#10392D] disabled:cursor-not-allowed disabled:bg-gray-300 sm:w-fit sm:min-w-56"
            >
              <ShoppingCart size={19} />
              {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </button>

            <Link
              href="/cart"
              className="mt-3 flex h-12 w-full items-center justify-center rounded-xl border border-[#174C3C] text-sm font-semibold text-[#174C3C] transition hover:bg-green-50 sm:w-fit sm:min-w-56"
            >
              View Cart
            </Link>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-gray-100 pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Leaf size={19} className="shrink-0 text-[#39815F]" />
                Fresh Products
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Truck size={19} className="shrink-0 text-[#39815F]" />
                Fast Delivery
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-600">
                <ShieldCheck size={19} className="shrink-0 text-[#39815F]" />
                Quality Assured
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
