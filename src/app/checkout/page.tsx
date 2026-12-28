
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  User,
  Mail,
  ShoppingBag,
  CreditCard,
  Truck,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { getCartStorageKey } from "@/lib/cart";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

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

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCartLoading, setIsCartLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    notes: "",
  });

  useEffect(() => {
    const cartKey = getCartStorageKey();
    const savedCart = localStorage.getItem(cartKey);

    try {
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          setCart(parsedCart);
        }
      }
    } catch {
      toast.error("Unable to load your cart.");
    } finally {
      setIsCartLoading(false);
    }
  }, []);

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const deliveryFee = cart.length > 0 ? 60 : 0;
  const total = subtotal + deliveryFee - discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    try {
      setIsApplyingCoupon(true);

      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        toast.error("Please login to apply a coupon.");
        router.push("/login");
        return;
      }

      const response = await fetch(`${API_URL}/coupons/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: couponCode.trim().toUpperCase(),
          subtotal,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid coupon code");
      }

      setAppliedCoupon(data.code);
      setDiscountAmount(data.discountAmount);
      toast.success("Coupon applied successfully!");
    } catch (error) {
      setAppliedCoupon("");
      setDiscountAmount(0);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to apply coupon"
      );
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isCartLoading) {
      return;
    }

    if (cart.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login before placing an order.");
      router.push("/login");
      return;
    }

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.postalCode.trim()
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9+\-\s]{8,15}$/.test(formData.phone)) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    try {
      setIsLoading(true);

      const orderPayload = {
        items: cart.map((item) => ({
          product: item.id,
          quantity: item.quantity,
        })),
        deliveryAddress: formData.address.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        postalCode: formData.postalCode.trim(),
        notes: formData.notes.trim(),
        couponCode: appliedCoupon || undefined,
      };

      // Stripe online payment
      if (paymentMethod === "online") {
        const response = await fetch(
          `${API_URL}/payments/create-checkout-session`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(orderPayload),
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.url) {
          throw new Error(
            data.message || "Unable to start online payment."
          );
        }

        toast.success("Redirecting to secure payment...");

        window.location.href = data.url;
        return;
      }

      // Cash on Delivery
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...orderPayload,
          paymentMethod: "cash_on_delivery",
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to place order.");
      }

      localStorage.removeItem(getCartStorageKey());
      window.dispatchEvent(new Event("greenbasket-update"));

      setCart([]);

      toast.success("Your order has been placed successfully!");

      router.push("/shop");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Cart loading state
  if (isCartLoading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-green-700" />
      </main>
    );
  }

  // Empty cart state
  if (cart.length === 0) {
    return (
      <section className="flex min-h-[65vh] items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-700">
            <ShoppingBag size={36} />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Your cart is empty
          </h1>

          <p className="mt-3 text-gray-500">
            Add some fresh groceries to your cart before proceeding to
            checkout.
          </p>

          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white transition hover:bg-green-800"
          >
            Explore Shop
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#f8faf8] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-700"
        >
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        <div className="mb-9">
          <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
            Freshness Delivered
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-gray-500">
            Complete your details and get your groceries delivered.
          </p>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3"
        >
          <div className="space-y-7 lg:col-span-2">
            {/* Customer Information */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <User size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Customer Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Enter your contact details.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Full Name *
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Email Address *
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="example@email.com"
                      required
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Phone Number *
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+880 1XXXXXXXXX"
                      required
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <MapPin size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Delivery Address
                  </h2>
                  <p className="text-sm text-gray-500">
                    Where should we deliver your groceries?
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Street Address *
                  </label>

                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="House number, street, area..."
                    required
                    rows={3}
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="city"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      City / District *
                    </label>

                    <input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city or district"
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="postalCode"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Postal Code *
                    </label>

                    <input
                      id="postalCode"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      placeholder="Postal code"
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="notes"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Order Notes (Optional)
                  </label>

                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Any special delivery instructions?"
                    rows={2}
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <CreditCard size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Payment Method
                  </h2>
                  <p className="text-sm text-gray-500">
                    Choose your preferred payment option.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                    paymentMethod === "cod"
                      ? "border-green-600 bg-green-50/60"
                      : "border-gray-200 hover:border-green-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                    className="h-4 w-4 accent-green-700"
                  />

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-green-700">
                    <Truck size={21} />
                  </div>

                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      Cash on Delivery
                    </p>
                    <p className="text-xs text-gray-500">
                      Pay when your groceries arrive.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                    paymentMethod === "online"
                      ? "border-green-600 bg-green-50/60"
                      : "border-gray-200 hover:border-green-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={paymentMethod === "online"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                    className="h-4 w-4 accent-green-700"
                  />

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-green-700">
                    <CreditCard size={21} />
                  </div>

                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      Online Payment
                    </p>
                    <p className="text-xs text-gray-500">
                      Card, mobile banking and other online methods.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:sticky lg:top-6">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-gray-900">
                Order Summary
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {cart.length} product{cart.length !== 1 ? "s" : ""} in your cart
              </p>

              <div className="mt-6 max-h-72 space-y-4 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold text-gray-800">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {item.quantity} × ৳{item.price}
                      </p>

                      <p className="mt-1 text-sm font-bold text-green-700">
                        ৳{item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Section */}
              <div className="mt-6 rounded-xl border border-green-100 bg-green-50/50 p-4">
                <h3 className="mb-2 text-sm font-bold text-gray-900">
                  Have a Coupon Code?
                </h3>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(event) => {
                      setCouponCode(event.target.value.toUpperCase());
                      setAppliedCoupon("");
                      setDiscountAmount(0);
                    }}
                    placeholder="Enter coupon code"
                    disabled={!!appliedCoupon}
                    className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm uppercase outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100"
                  />

                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={isApplyingCoupon || !!appliedCoupon}
                    className="shrink-0 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isApplyingCoupon
                      ? "Applying..."
                      : appliedCoupon
                        ? "Applied"
                        : "Apply"}
                  </button>
                </div>

                {appliedCoupon && (
                  <div className="mt-3 flex items-center justify-between text-xs font-medium text-green-700">
                    <span>
                      ✓ {appliedCoupon} applied successfully
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon("");
                        setCouponCode("");
                        setDiscountAmount(0);
                        toast.success("Coupon removed");
                      }}
                      className="underline hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="my-6 border-t border-dashed border-gray-200" />

              {/* Price Summary */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ৳{subtotal.toLocaleString("en-BD")}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-gray-900">
                    ৳{deliveryFee}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between font-semibold text-green-700">
                    <span>Coupon Discount</span>
                    <span>
                      -৳{discountAmount.toLocaleString("en-BD")}
                    </span>
                  </div>
                )}

                <div className="flex justify-between border-t border-gray-100 pt-4 text-base font-bold text-gray-900">
                  <span>Total Amount</span>
                  <span className="text-xl text-green-700">
                    ৳{total.toLocaleString("en-BD")}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3.5 font-semibold text-white shadow-lg shadow-green-700/15 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Place Order
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

              <div className="mt-5 flex items-start gap-2 rounded-xl bg-green-50 p-3">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-green-700"
                />
                <p className="text-xs text-gray-500">
                  Your information is protected. Your order will be securely
                  processed through our backend.
                </p>
              </div>

              <p className="mt-4 text-center text-xs text-gray-400">
                By placing your order, you agree to our terms and conditions.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
