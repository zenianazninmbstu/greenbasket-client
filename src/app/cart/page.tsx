
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { getCartStorageKey } from "@/lib/cart";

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

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const cartKey = getCartStorageKey();

    try {
      const savedCart = localStorage.getItem(cartKey);

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          const normalizedCart = parsedCart.map((item, index) => ({
            ...item,
            id: String(
              item.id ?? item.productId ?? item._id ?? `legacy-${index}`
            ),
          }));

          requestAnimationFrame(() => {
            setCartItems(normalizedCart);
          });
        }
      }
    } catch {
      localStorage.removeItem(cartKey);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      const cartKey = getCartStorageKey();
      localStorage.setItem(cartKey, JSON.stringify(cartItems));
    }
  }, [cartItems, isLoaded]);

  const updateQuantity = (id: string, change: number) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id: string) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== id)
    );

    toast.success("Product removed from cart.");
  };

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const deliveryFee = cartItems.length > 0 ? 60 : 0;
  const total = subtotal + deliveryFee;

  if (!isLoaded) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAF7]">
        <div className="text-sm font-medium text-[#174C3C]">
          Loading your cart...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAF7] px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/shop"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#174C3C] transition hover:text-[#39815F]"
        >
          <ArrowLeft size={18} />
          Continue Shopping
        </Link>

        <div className="mb-9">
          <p className="text-sm font-semibold text-[#39815F]">
            YOUR SHOPPING BAG
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review your selected products before checkout.
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
              <ShoppingBag size={36} className="text-[#39815F]" />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-gray-900">
              Your cart is empty!
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              Looks like you haven't added any groceries yet. Explore our fresh
              collection and find something you love.
            </p>

            <Link
              href="/shop"
              className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#174C3C] px-7 text-sm font-semibold text-white transition hover:bg-[#10392D]"
            >
              <ShoppingCart size={18} />
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-7 lg:grid-cols-3">
            <section className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  Cart Items ({cartItems.length})
                </h2>

                <button
                  onClick={() => {
                    setCartItems([]);
                    toast.success("Your cart has been cleared.");
                  }}
                  className="text-sm font-medium text-red-500 transition hover:text-red-700"
                >
                  Clear Cart
                </button>
              </div>

              {cartItems.map((item) => (
                <article
                  key={`${item.id}-${item.name}`}
                  className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-28 sm:w-28">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#39815F]">
                      {item.category}
                    </p>

                    <h3 className="mt-1 text-base font-bold text-gray-900">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {item.store} · {item.unit}
                    </p>

                    <p className="mt-3 text-lg font-bold text-[#174C3C]">
                      ৳{item.price}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-2 py-1.5">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-gray-600 transition hover:bg-gray-100"
                      >
                        <Minus size={15} />
                      </button>

                      <span className="min-w-5 text-center text-sm font-semibold text-gray-800">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-gray-600 transition hover:bg-gray-100"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <p className="font-bold text-gray-900">
                      ৳{item.price * item.quantity}
                    </p>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="flex items-center gap-1 text-xs font-medium text-red-500 transition hover:text-red-700"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </section>

            <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ৳{subtotal}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-gray-900">
                    ৳{deliveryFee}
                  </span>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex justify-between text-base font-bold text-gray-900">
                    <span>Total</span>
                    <span className="text-[#174C3C]">৳{total}</span>
                  </div>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#174C3C] text-sm font-semibold text-white transition hover:bg-[#10392D]"
              >
                Proceed to Checkout
                <ArrowLeft size={17} className="rotate-180" />
              </Link>

              <div className="mt-6 space-y-4 border-t border-gray-100 pt-5">
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <Truck size={19} className="shrink-0 text-[#39815F]" />
                  Delivery fee ৳60 per order
                </div>

                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <ShieldCheck size={19} className="shrink-0 text-[#39815F]" />
                  Secure checkout experience
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
