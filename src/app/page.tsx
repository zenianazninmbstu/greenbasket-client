
"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { getCartStorageKey } from "@/lib/cart";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Headphones,
  Leaf,
  Star,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const slides = [
  {
    tag: "FRESHNESS AT YOUR DOORSTEP",
    title: "Fresh Groceries,\nHappy Living!",
    description:
      "Discover farm-fresh fruits, vegetables, and everyday essentials delivered right to your doorstep.",
    button: "Shop Now",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=2000&q=90",
  },
  {
    tag: "HEALTHY FOOD, HEALTHY LIFE",
    title: "Eat Fresh.\nLive Better.",
    description:
      "Choose from our carefully selected collection of fresh and healthy grocery products.",
    button: "Shop Now",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=2000&q=90",
  },
  {
    tag: "SPECIAL DEALS JUST FOR YOU",
    title: "Save More,\nShop Smarter!",
    description:
      "Enjoy amazing grocery deals and exclusive discounts on your everyday essentials.",
    button: "Shop Now",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=2000&q=90",
  },
];

const categories = [
  { name: "Fresh Fruits", icon: "🍎", color: "bg-red-50" },
  { name: "Vegetables", icon: "🥦", color: "bg-green-50" },
  { name: "Dairy & Eggs", icon: "🥛", color: "bg-blue-50" },
  { name: "Meat & Fish", icon: "🐟", color: "bg-orange-50" },
  { name: "Bakery", icon: "🍞", color: "bg-yellow-50" },
  { name: "Beverages", icon: "🥤", color: "bg-purple-50" },
];

const products = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "Fresh Fruits",
    store: "Fresh Mart",
    unit: "1 kg",
    price: 220,
    oldPrice: 260,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&q=80",
    tag: "20% OFF",
  },
  {
    id: 2,
    name: "Organic Broccoli",
    category: "Vegetables",
    store: "Green Farm",
    unit: "500 g",
    price: 90,
    oldPrice: 110,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&q=80",
    tag: "18% OFF",
  },
  {
    id: 3,
    name: "Fresh Milk",
    category: "Dairy & Eggs",
    store: "Daily Dairy",
    unit: "1 litre",
    price: 95,
    oldPrice: 110,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&q=80",
    tag: "BEST SELLER",
  },
  {
    id: 4,
    name: "Fresh Strawberries",
    category: "Fresh Fruits",
    store: "Fruit Valley",
    unit: "500 g",
    price: 180,
    oldPrice: 220,
    rating: 4.6,
    image:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600&q=80",
    tag: "18% OFF",
  },
];

const benefits = [
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Get your groceries delivered fresh to your doorstep.",
  },
  {
    icon: ShieldCheck,
    title: "Quality Guaranteed",
    description: "We carefully select quality products for your family.",
  },
  {
    icon: Leaf,
    title: "Fresh & Healthy",
    description: "Enjoy fresh produce and everyday essentials.",
  },
  {
    icon: Headphones,
    title: "Friendly Support",
    description: "Our support team is always ready to help you.",
  },
];

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);

  // Automatically change hero slides every 5 seconds.
  useEffect(() => {
    const sliderInterval = setInterval(() => {
      setActiveSlide((previous) => (previous + 1) % slides.length);
    }, 5000);

    return () => clearInterval(sliderInterval);
  }, []);

  const handleAddToCart = (product: (typeof products)[number]) => {
    const cartKey = getCartStorageKey();
    const savedCart = localStorage.getItem(cartKey);
    let cart = [];

    try {
      cart = savedCart ? JSON.parse(savedCart) : [];
      if (!Array.isArray(cart)) cart = [];
    } catch {
      cart = [];
    }

    const existingItem = cart.find(
      (item: {
        productId?: string | number;
        _id?: string;
        id?: string | number;
      }) =>
        String(item.productId ?? item._id ?? item.id) ===
        String(product.id)
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        productId: product.id,
        _id: String(product.id),
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
        unit: product.unit,
        stock: 99,
      });
    }

    localStorage.setItem(cartKey, JSON.stringify(cart));
    window.dispatchEvent(new Event("greenbasket-update"));

    toast.success(`${product.name} added to cart!`);
  };

  const currentSlide = slides[activeSlide];

  const nextSlide = () => {
    setActiveSlide((previous) => (previous + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveSlide(
      (previous) => (previous - 1 + slides.length) % slides.length
    );
  };

  return (
    <div className="overflow-hidden bg-[#FCFDF9] text-gray-800">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <div
          className="relative min-h-[480px] overflow-hidden rounded-3xl bg-green-950 shadow-xl sm:min-h-[520px] lg:min-h-[570px]"
          aria-roledescription="carousel"
          aria-label="GreenBasket grocery highlights"
        >
          {/* Background Images */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 0.7 },
                scale: { duration: 5, ease: "linear" },
              }}
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url("${currentSlide.image}")`,
              }}
            />
          </AnimatePresence>

          {/* Dark Green Image Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#062719]/95 via-[#0B3524]/80 to-[#0B3524]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#062719]/50 via-transparent to-transparent" />

          {/* Hero Content */}
          <div className="relative z-10 flex min-h-[480px] items-center px-6 py-16 sm:min-h-[520px] sm:px-12 lg:min-h-[570px] lg:px-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="max-w-2xl"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold tracking-widest text-green-100 shadow-sm backdrop-blur-md sm:text-sm">
                  <Sparkles size={15} />
                  {currentSlide.tag}
                </span>

                <h1 className="mt-7 whitespace-pre-line text-4xl font-extrabold leading-tight tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-7xl">
                  {currentSlide.title}
                </h1>

                <p className="mt-6 max-w-lg text-sm leading-7 text-green-50/95 drop-shadow-sm sm:text-base sm:leading-8">
                  {currentSlide.description}
                </p>

                <Link
                  href="/shop"
                  className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#D8F36A] px-7 py-3.5 text-sm font-bold text-green-950 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-2xl sm:px-8 sm:py-4"
                >
                  Shop Now
                  <ArrowRight size={18} />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slider Controls */}
          <div className="absolute bottom-6 right-5 z-20 flex items-center gap-3 sm:bottom-9 sm:right-10">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur-md transition hover:bg-white hover:text-green-900"
            >
              <ChevronLeft size={21} />
            </button>

            <div className="flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  type="button"
                  key={slide.tag}
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={activeSlide === index ? "true" : undefined}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeSlide === index
                      ? "w-8 bg-[#D8F36A]"
                      : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur-md transition hover:bg-white hover:text-green-900"
            >
              <ChevronRight size={21} />
            </button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-green-600">
              Explore our collection
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Shop By Category
            </h2>
            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Everything you need, all in one place.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-bold text-green-700 transition hover:text-green-900"
          >
            View All <ArrowRight size={17} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -7 }}
            >
              <Link
                href={`/shop?category=${encodeURIComponent(category.name)}`}
                className={`flex min-h-36 flex-col items-center justify-center rounded-2xl ${category.color} p-5 text-center transition-shadow hover:shadow-md sm:min-h-40`}
              >
                <span className="text-4xl sm:text-5xl">
                  {category.icon}
                </span>
                <h3 className="mt-4 text-sm font-bold text-gray-800 sm:text-base">
                  {category.name}
                </h3>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-[#F3F7ED] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-green-600">
                Handpicked for you
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Featured Products
              </h2>
              <p className="mt-2 text-sm text-gray-500 sm:text-base">
                Fresh picks at prices you will love.
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-sm font-bold text-green-700 transition hover:text-green-900"
            >
              Browse All <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-shadow hover:shadow-xl"
              >
                <Link
                  href={`/shop/${product.id}`}
                  className="relative block overflow-hidden bg-gray-50"
                >
                  <div className="absolute left-3 top-3 z-10 rounded-full bg-green-600 px-3 py-1.5 text-[10px] font-bold text-white">
                    {product.tag}
                  </div>

                  <div className="h-52 overflow-hidden sm:h-56">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                    />
                  </div>
                </Link>

                <div className="p-4">
                  <p className="text-xs font-medium text-green-600">
                    {product.category}
                  </p>

                  <h3 className="mt-2 text-base font-bold text-gray-900">
                    {product.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Sold by {product.store}
                  </p>

                  <div className="mt-3 flex items-center gap-1 text-xs text-amber-500">
                    <Star size={14} fill="currentColor" />
                    <span className="font-semibold">{product.rating}</span>
                    <span className="text-gray-400">· {product.unit}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-lg font-extrabold text-green-800">
                        ৳{product.price}
                      </p>
                      <p className="text-xs text-gray-400 line-through">
                        ৳{product.oldPrice}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="flex h-10 items-center gap-2 rounded-full bg-green-700 px-4 text-xs font-bold text-white transition hover:bg-green-800 sm:text-sm"
                    >
                      <ShoppingCart size={15} />
                      Add
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Special Offer */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#173F2D] px-6 py-12 sm:px-12 lg:px-16">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-green-500/20 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-52 w-52 rounded-full bg-lime-300/10 blur-3xl" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#D8F36A] px-4 py-2 text-xs font-bold text-green-950">
                <Sparkles size={14} />
                LIMITED TIME OFFER
              </span>

              <h2 className="mt-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                Fresh Deals.
                <br />
                Better Savings.
              </h2>

              <p className="mt-4 max-w-md text-sm leading-7 text-green-100/80 sm:text-base">
                Discover special grocery offers and enjoy more value on your
                everyday shopping.
              </p>

              <Link
                href="/shop"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#D8F36A] px-7 py-3.5 text-sm font-bold text-green-950 transition hover:bg-white"
              >
                Explore Offers <ArrowRight size={17} />
              </Link>
            </div>

            <div className="flex h-48 w-48 shrink-0 items-center justify-center self-center rounded-full border border-white/20 bg-white/10 text-center backdrop-blur-sm sm:h-56 sm:w-56 md:self-auto">
              <div>
                <p className="text-sm font-semibold text-green-100">
                  SPECIAL
                </p>
                <p className="text-5xl font-black text-[#D8F36A]">DEALS</p>
                <p className="mt-1 text-xs font-medium tracking-widest text-white">
                  EVERYDAY
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-green-600">
              The GreenBasket promise
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Why Choose GreenBasket?
            </h2>
            <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
              We make everyday grocery shopping easier, fresher, and more
              convenient for you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;

              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex flex-col items-center text-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                    <Icon size={29} strokeWidth={1.8} />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-gray-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-gray-500">
                    {benefit.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-[#F3F7ED] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
            <Leaf size={27} />
          </div>

          <h2 className="mt-5 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Fresh Updates, Straight to You
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            Stay connected with GreenBasket for fresh arrivals, grocery tips,
            and special offers.
          </p>

          <Link
            href="/register"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-green-700 px-8 py-3.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-green-800"
          >
            Join GreenBasket <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Bottom Trust Strip */}
      <section className="border-t border-green-100 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 text-xs font-semibold text-gray-500 sm:px-6 sm:text-sm lg:px-8">
          <span className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-green-600" />
            Secure Shopping
          </span>
          <span className="flex items-center gap-2">
            <Truck size={17} className="text-green-600" />
            Reliable Delivery
          </span>
          <span className="flex items-center gap-2">
            <Clock3 size={17} className="text-green-600" />
            Everyday Convenience
          </span>
        </div>
      </section>
    </div>
  );
}
