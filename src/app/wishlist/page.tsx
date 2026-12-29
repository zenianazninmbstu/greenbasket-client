"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Trash2,
  Package,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { getCartStorageKey } from "@/lib/cart";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

type Product = {
  _id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  stock: number;
  unit: string;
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

export default function WishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [cartLoadingId, setCartLoadingId] = useState<string | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const loadWishlist = async () => {
      const token = localStorage.getItem("greenbasket-token");
      const savedUser = localStorage.getItem("greenbasket-user");

      if (!token || !savedUser) {
        setLoggedIn(false);
        setLoading(false);
        return;
      }

      try {
        const user = JSON.parse(savedUser);

        if (user.role !== "customer") {
          setLoggedIn(false);
          setLoading(false);
          return;
        }

        setLoggedIn(true);

        const response = await fetch(`${API_URL}/wishlist`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load wishlist");
        }

        setProducts(data.products || []);
      } catch (error) {
        console.error("Wishlist loading error:", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load wishlist"
        );
      } finally {
        setLoading(false);
      }
    };

    loadWishlist();
  }, []);

  const handleRemove = async (productId: string) => {
    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login first");
      return;
    }

    setRemovingId(productId);

    try {
      const response = await fetch(
        `${API_URL}/wishlist/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not remove product");
      }

      setProducts(data.products || []);
      window.dispatchEvent(new Event("greenbasket-update"));
      toast.success("Removed from wishlist");
    } catch (error) {
      console.error("Remove wishlist error:", error);
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setRemovingId(null);
    }
  };

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      toast.error("This product is out of stock");
      return;
    }

    setCartLoadingId(product._id);

    try {
      const cartKey = getCartStorageKey();
      const savedCart = localStorage.getItem(cartKey);
      const cart: CartItem[] = savedCart ? JSON.parse(savedCart) : [];

      const existingItem = cart.find(
        (item) => item.id === product._id
      );

      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          toast.error("Maximum available stock reached");
          return;
        }

        existingItem.quantity += 1;
      } else {
        cart.push({
          id: product._id,
          name: product.name,
          category: product.category,
          store: "GreenBasket Store",
          unit: product.unit,
          price: product.price,
          image: product.image,
          quantity: 1,
        });
      }

      localStorage.setItem(cartKey, JSON.stringify(cart));
      window.dispatchEvent(new Event("greenbasket-update"));

      toast.success(`${product.name} added to cart`);
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error("Could not add product to cart");
    } finally {
      setCartLoadingId(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center bg-[#F8FAF7]">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-green-600" />
          <p className="mt-4 text-gray-600">Loading your wishlist...</p>
        </div>
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center bg-[#F8FAF7] px-4">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <Heart className="mx-auto h-14 w-14 text-green-600" />
          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Your Wishlist
          </h1>
          <p className="mt-3 text-gray-600">
            Please login with your customer account to view your wishlist.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            Login to Continue
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAF7] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Continue Shopping
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-2xl bg-green-100 p-3">
            <Heart className="h-7 w-7 fill-green-600 text-green-600" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Wishlist
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Your favorite products in one place.
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <Package className="mx-auto h-16 w-16 text-gray-300" />
            <h2 className="mt-5 text-xl font-bold text-gray-800">
              Your wishlist is empty
            </h2>
            <p className="mt-2 text-gray-500">
              Explore our shop and save products you love.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
            >
              <ShoppingCart size={18} />
              Explore Products
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm font-medium text-gray-600">
              {products.length} saved{" "}
              {products.length === 1 ? "product" : "products"}
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <Link
                    href={`/shop/${product._id}`}
                    className="relative block h-52 overflow-hidden bg-gray-50"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-300 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Package className="h-14 w-14 text-gray-300" />
                      </div>
                    )}
                  </Link>

                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
                      {product.category}
                    </p>

                    <Link href={`/shop/${product._id}`}>
                      <h2 className="mt-2 line-clamp-1 text-lg font-bold text-gray-900 hover:text-green-700">
                        {product.name}
                      </h2>
                    </Link>

                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-xl font-bold text-green-700">
                        ৳{product.price}
                        <span className="ml-1 text-xs font-normal text-gray-500">
                          / {product.unit}
                        </span>
                      </p>

                      <span
                        className={`text-xs font-medium ${
                          product.stock > 0
                            ? "text-green-600"
                            : "text-red-500"
                        }`}
                      >
                        {product.stock > 0
                          ? `${product.stock} in stock`
                          : "Out of stock"}
                      </span>
                    </div>

                    <div className="mt-5 flex gap-2">
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={
                          product.stock <= 0 ||
                          cartLoadingId === product._id
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        {cartLoadingId === product._id ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <ShoppingCart size={17} />
                        )}
                        Add to Cart
                      </button>

                      <button
                        onClick={() => handleRemove(product._id)}
                        disabled={removingId === product._id}
                        aria-label="Remove from wishlist"
                        title="Remove from wishlist"
                        className="rounded-xl border border-red-100 p-3 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {removingId === product._id ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}