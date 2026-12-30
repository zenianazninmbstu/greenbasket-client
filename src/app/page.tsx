
"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useEffect, useRef, useState } from "react";
import { getCartStorageKey } from "@/lib/cart";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Headphones,
  Leaf,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

type StoreInfo = {
  _id: string;
  name?: string;
  storeName?: string;
};

type Product = {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  stock: number;
  unit: string;
  store?: string | StoreInfo;
};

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
  const [direction, setDirection] = useState(1);
  const currentSlide = slides[activeSlide];

const nextSlide = () => {
  setDirection(1);
  setActiveSlide((previous) => (previous + 1) % slides.length);
};

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");
  const offersCarouselRef = useRef<HTMLDivElement>(null);
  const [activeOfferDot, setActiveOfferDot] = useState(0);
 
// Automatically change slides every 5 seconds.
useEffect(() => {
  const sliderInterval = setInterval(() => {
    setDirection(1);
    setActiveSlide((previous) => (previous + 1) % slides.length);
  }, 5000);

  return () => clearInterval(sliderInterval);
}, []);

useEffect(() => {
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      setProductError("");

      const response = await fetch(
        `${API_URL}/products?page=1&limit=50`
      );

      if (!response.ok) {
        throw new Error("Failed to load products.");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Could not load products.");
      }

      setProducts(data.products || []);
    } catch (error) {
      setProductError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  fetchProducts();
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
    String(product._id)
);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
  productId: product._id,
  _id: product._id,
  id: product._id,
  name: product.name,
  category: product.category,
  store:
    typeof product.store === "object" && product.store
      ? product.store.storeName || product.store.name || "GreenBasket Store"
      : "GreenBasket Store",
  price: product.price,
  image: product.image,
  quantity: 1,
  unit: product.unit,
  stock: product.stock,
});
  }

  localStorage.setItem(cartKey, JSON.stringify(cart));
  window.dispatchEvent(new Event("greenbasket-update"));

  toast.success(`${product.name} added to cart!`);
};

const featuredProducts = products.slice(0, 4);

const discountedProducts = products.filter(
  (product) =>
    product.originalPrice !== undefined &&
    product.originalPrice > product.price
);

// Automatically scroll Special Offers carousel.
useEffect(() => {
  const interval = window.setInterval(() => {
    const carousel = offersCarouselRef.current;
    if (!carousel) return;

    const card = carousel.querySelector<HTMLElement>(
      "[data-offer-card]"
    );

    if (!card) return;

    const step = card.offsetWidth + 24;
    const maxScroll = carousel.scrollWidth - carousel.clientWidth;

    if (maxScroll <= 5) return;

    if (carousel.scrollLeft >= maxScroll - 8) {
      carousel.scrollTo({
        left: 0,
        behavior: "smooth",
      });
    } else {
      carousel.scrollBy({
        left: step,
        behavior: "smooth",
      });
    }
  }, 5000);

  return () => window.clearInterval(interval);
}, [discountedProducts.length]);

// Update active dot while scrolling.
useEffect(() => {
  const carousel = offersCarouselRef.current;
  if (!carousel) return;

  const updateActiveDot = () => {
    const maxScroll =
      carousel.scrollWidth - carousel.clientWidth;

    if (maxScroll <= 5) {
      setActiveOfferDot(0);
      return;
    }

    const progress = carousel.scrollLeft / maxScroll;

    setActiveOfferDot(
      Math.min(3, Math.round(progress * 3))
    );
  };

  carousel.addEventListener("scroll", updateActiveDot, {
    passive: true,
  });

  return () => {
    carousel.removeEventListener("scroll", updateActiveDot);
  };
}, [discountedProducts.length]);


const slideVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    scale: 1.12,
    opacity: 0,
  }),
 center: {
  x: "0%",
  opacity: 1,
  scale: [1, 1.12],
  transition: {
    x: {
      duration: 1,
      ease: [0.22, 1, 0.36, 1] as const,
    },
    scale: {
      delay: 1,
      duration: 4,
      ease: "easeInOut",
    },
    opacity: {
      duration: 0.8,
    },
  },
},
  exit: (direction: number) => ({
    x: direction > 0 ? "-100%" : "100%",
    scale: 1.08,
    opacity: 0,
    transition: {
      duration: 1,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

const previousSlide = () => {
  setDirection(-1);
  setActiveSlide(
    (previous) => (previous - 1 + slides.length) % slides.length
  );
};
  return (
    <div className="overflow-hidden bg-[#FCFDF9] text-gray-800">
     
{/* Hero Section */}
<section className="relative w-full overflow-hidden pt-0">
  <div
    className="relative h-[400px] w-full overflow-hidden rounded-none bg-green-950 sm:h-[480px] lg:h-[540px]"
    aria-roledescription="carousel"
    aria-label="GreenBasket grocery highlights"
  >
    {/* Sliding Background Images */}
    <AnimatePresence initial={false} custom={direction} mode="sync">
      <motion.div
        key={activeSlide}
        custom={direction}
        variants={slideVariants}
        initial="enter"
        animate="center"
        exit="exit"
transition={{
  x: {
    duration: 0.9,
    ease: [0.22, 1, 0.36, 1],
  },
  scale: {
    duration: 5,
    ease: "easeInOut",
  },
  opacity: { duration: 0.8 },
}}
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url("${currentSlide.image}")`,
        }}
      />
    </AnimatePresence>

    {/* Image Overlay */}
    <div className="absolute inset-0 bg-gradient-to-r from-[#062719]/95 via-[#0B3524]/75 to-[#0B3524]/20" />
    <div className="absolute inset-0 bg-gradient-to-t from-[#062719]/60 via-transparent to-transparent" />

    {/* Content */}
    <div className="relative z-10 flex h-full items-center px-5 py-12 sm:px-10 lg:px-16 xl:px-24">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlide}
         initial={{ opacity: 0, y: 25 }}
animate={{ opacity: 1, y: 0 }}
exit={{ opacity: 0, y: -20 }}
transition={{ duration: 0.45 }}
          className="w-full max-w-2xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold tracking-widest text-green-100 backdrop-blur-md sm:text-sm">
            <Sparkles size={15} />
            {currentSlide.tag}
          </span>

          <h1 className="mt-5 whitespace-pre-line text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-lg sm:text-4xl lg:text-5xl">
            {currentSlide.title}
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-7 text-green-50/95 sm:text-base sm:leading-8">
            {currentSlide.description}
          </p>

          <Link
            href="/shop"
            className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#D8F36A] px-7 py-3.5 text-sm font-bold text-green-950 shadow-xl transition-all duration-300 hover:-translate-y-2 hover:scale-105 hover:bg-white hover:shadow-2xl active:scale-95 sm:px-8 sm:py-4"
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
            onClick={() => {
              setDirection(index > activeSlide ? 1 : -1);
              setActiveSlide(index);
            }}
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


      
{/* Featured Categories */}
<section className="bg-[#FCFDF9] py-14 sm:py-16 lg:py-20">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

  {/* Section Heading */}
<div className="mb-9 text-center sm:mb-12">
  <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-600 sm:text-sm">
    Explore our collection
  </p>

  <h2 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl lg:text-4xl">
    Shop By Category
  </h2>

  <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-gray-500 sm:text-base">
    Everything you need, all in one place.
  </p>

  <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-green-600" />
</div>

    {/* Category Cards */}
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6 lg:gap-6">
      {categories.map((category, index) => {
        const categoryImages: Record<string, string> = {
          "Fresh Fruits":
            "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=600&auto=format&fit=crop&q=80",
          Vegetables:
            "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80",
          "Dairy & Eggs":
            "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&auto=format&fit=crop&q=80",
          "Meat & Fish":
            "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&auto=format&fit=crop&q=80",
          Bakery:
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
          Beverages:
            "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&auto=format&fit=crop&q=80",
        };

        return (
          <motion.div
            key={category.name}
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: index * 0.07,
            }}
            whileHover={{ y: -9 }}
            className="h-full"
          >
            <Link
              href={`/shop?category=${encodeURIComponent(category.name)}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-green-100 bg-white p-2.5 shadow-sm transition-all duration-300 hover:border-green-300 hover:shadow-xl sm:rounded-3xl sm:p-3"
            >
              {/* Category Image */}
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-green-50 sm:rounded-2xl">
                <img
                  src={categoryImages[category.name]}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-60" />
              </div>

              {/* Category Name */}
              <div className="flex min-h-[58px] items-center justify-center px-1 text-center sm:min-h-[65px]">
                <h3 className="text-sm font-bold text-gray-800 transition-colors duration-300 group-hover:text-green-700 sm:text-base">
                  {category.name}
                </h3>
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>

  {/* View All */}
<div className="mt-9 text-center sm:mt-11">
  <Link
    href="/shop"
    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-green-700 px-7 py-3 text-sm font-bold text-green-700 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700 hover:text-white hover:shadow-lg"
  >
    View All
    <ArrowRight size={17} />
  </Link>
</div>

  </div>
</section>

    
{/* Featured Products */}
<section className="bg-[#F3F7ED] py-16 sm:py-20">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

    {/* Centered Section Heading */}
    <div className="relative mb-10 sm:mb-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-green-600">
          Handpicked for you
        </p>

        <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
          Featured Products
        </h2>

        <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
          Fresh picks at prices you will love.
        </p>
      </div>

      <div className="mt-5 text-center sm:absolute sm:bottom-0 sm:right-0 sm:mt-0">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-sm font-bold text-green-700 transition hover:text-green-900"
        >
          Browse All <ArrowRight size={17} />
        </Link>
      </div>
    </div>

    {/* Product Cards */}
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {featuredProducts.map((product, index) => (
        <motion.article
          key={product._id}
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ y: -6 }}
          className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-shadow hover:shadow-xl"
        >
         <Link
  href={`/shop/${product._id}`}
            className="relative block overflow-hidden bg-gray-50"
          >
           {product.originalPrice !== undefined &&
 product.originalPrice > product.price && (
  <div className="absolute left-3 top-3 z-10 rounded-full bg-green-600 px-3 py-1.5 text-[10px] font-extrabold text-white shadow-md">
    {Math.round(
      ((product.originalPrice - product.price) /
        product.originalPrice) *
        100
    )}
    % OFF
  </div>
)}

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
              Sold by{" "}
{typeof product.store === "object" && product.store
  ? product.store.storeName || product.store.name || "GreenBasket Store"
  : "GreenBasket Store"}
            </p>

           <div className="mt-3 flex items-center gap-1 text-xs text-gray-500">
  <span className="font-medium">{product.unit}</span>
  <span>·</span>
  <span>
    {product.stock > 0
      ? `${product.stock} available`
      : "Out of Stock"}
  </span>
</div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-4">
              <div>
                <p className="text-lg font-extrabold text-green-800">
                  ৳{product.price}
                </p>
                 
                {product.originalPrice !== undefined &&
 product.originalPrice > product.price && (
  <p className="text-xs text-gray-400 line-through">
    ৳{product.originalPrice}
  </p>
)}
              </div>

              <button
  type="button"
  disabled={product.stock <= 0}
  onClick={() => handleAddToCart(product)}
  className="flex h-10 items-center gap-2 rounded-full bg-green-700 px-4 text-xs font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400 sm:text-sm"
>
  <ShoppingCart size={15} />
  {product.stock > 0 ? "Add" : "Out of Stock"}
</button>
            </div>
          </div>
        </motion.article>
      ))}
    </div>

  </div>
</section>



     

{/* How It Works */}
<section className="relative overflow-hidden bg-[#F7FAF3] py-16 sm:py-20">
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mx-auto mb-14 max-w-2xl text-center"
    >
      <span className="inline-flex rounded-full bg-green-100 px-4 py-2 text-xs font-bold uppercase tracking-widest text-green-700">
        Simple & Convenient
      </span>

      <h2 className="mt-5 text-3xl font-extrabold text-gray-900 sm:text-4xl">
        How GreenBasket Works
      </h2>

      <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
        From choosing your favourite groceries to getting them delivered,
        enjoy a fresh and effortless shopping experience.
      </p>
    </motion.div>

    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {[
        {
          number: "01",
          title: "Browse Products",
          description:
            "Explore fresh fruits, vegetables and everyday essentials from our collection.",
          image:
            "https://assets1.canadiangrocer.com/images/v/max_width_1440/2021-06/Vegetables%20online%20LanKS%20Shutterstock%20teaser.jpg",
          alt: "Fresh vegetables and grocery shopping",
          icon: ShoppingCart,
        },
        {
          number: "02",
          title: "Place Your Order",
          description:
            "Choose your favourite products, add them to your cart and complete checkout.",
          image:
            "https://framerusercontent.com/images/fRZJk2H1VbIolYrTZgRuyJmmpIc.png?height=500&width=1020",
          alt: "Online grocery shopping on a smartphone",
          icon: ShieldCheck,
        },
        {
          number: "03",
          title: "Get Fresh Delivery",
          description:
            "Relax while our delivery service brings your carefully selected groceries to your doorstep.",
          image:
            "https://tendenzeonline.info/images/-U6ca1NFnm4MkFUu_ueB67WcCDg%3D/3221/max-1200x800/Netcomm_FoodGrocery25_articolo.jpg",
          alt: "Delivery person bringing fresh groceries to a customer",
          icon: Truck,
        },
      ].map((step, index) => {
        const Icon = step.icon;

        return (
          <motion.article
            key={step.number}
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.65,
              delay: index * 0.15,
            }}
            whileHover={{ y: -8 }}
            className="group overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl"
          >
            <div className="relative h-56 overflow-hidden sm:h-60 lg:h-56">
              <img
                src={step.image}
                alt={step.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-green-950/70 via-transparent to-transparent" />

              <span className="absolute left-5 top-5 rounded-full border border-white/30 bg-white/20 px-4 py-2 text-sm font-extrabold text-white backdrop-blur-md">
                STEP {step.number}
              </span>

              <div className="absolute bottom-5 left-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D8F36A] text-green-950 shadow-lg">
                <Icon size={24} />
              </div>
            </div>

            <div className="p-6 sm:p-7">
              <h3 className="text-xl font-extrabold text-gray-900 transition-colors group-hover:text-green-700">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                {step.description}
              </p>

              <div className="mt-6 h-1 w-12 rounded-full bg-[#D8F36A] transition-all duration-500 group-hover:w-20" />
            </div>
          </motion.article>
        );
      })}
    </div>

    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mt-12 text-center"
    >
      <Link
        href="/shop"
        className="inline-flex min-h-12 items-center gap-3 rounded-full bg-green-700 px-8 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-green-800 hover:shadow-xl active:scale-95"
      >
        Start Shopping
        <ArrowRight size={18} />
      </Link>
    </motion.div>

  </div>
</section>


{/* Dynamic Special Offers */}
<section className="bg-[#F7FAF3] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
  <div className="mx-auto max-w-7xl">

    {/* Section Heading */}
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mx-auto mb-8 max-w-2xl text-center"
    >
      <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-xs font-bold uppercase tracking-widest text-green-700">
        <Sparkles size={15} />
        Limited Time Deals
      </span>

      <h2 className="mt-4 text-3xl font-extrabold text-gray-900 sm:text-4xl">
        Special Offers
      </h2>

      <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
        Enjoy amazing discounts on your favourite groceries.
        Fresh choices, better prices!
      </p>
    </motion.div>

    

    {/* Loading State */}
    {loadingProducts ? (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-[430px] animate-pulse rounded-3xl bg-green-100"
          />
        ))}
      </div>
    ) : productError ? (
      <p className="py-10 text-center text-sm text-red-600">
        Unable to load special offers. Please try again later.
      </p>
    ) : discountedProducts.length > 0 ? (

      /* Horizontal Product Carousel */
      <div
        ref={offersCarouselRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {discountedProducts.map((product, index) => {
          const discountPercentage = Math.round(
            ((product.originalPrice! - product.price) /
              product.originalPrice!) * 100
          );

          const savings = product.originalPrice! - product.price;

          return (
            <motion.article
              key={product._id}
              data-offer-card
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.5,
                delay: Math.min(index * 0.06, 0.3),
              }}
              whileHover={{ y: -5 }}
              className="w-full min-w-0 shrink-0 basis-full snap-start overflow-hidden rounded-3xl border border-green-100 bg-[#EEF0DC] p-3 shadow-md transition-all duration-300 hover:border-green-200 hover:shadow-xl sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-4.5rem)/4)]"
            >

              {/* Product Image */}
              <Link
                href={`/shop/${product._id}`}
                className="group relative block h-52 overflow-hidden rounded-2xl bg-white"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Discount Sticker */}
                <div className="absolute right-3 top-3 z-10 rotate-6">
                  <div className="flex h-28 w-28 items-center justify-center rounded-[45%_55%_48%_52%] border-4 border-red-800 bg-[#E52B2B] shadow-xl sm:h-32 sm:w-32">

                    <div className="absolute inset-2 rounded-[45%_55%_48%_52%] border border-dashed border-white/80" />

                    <div className="relative flex flex-col items-center">
                      <span className="text-[9px] font-black uppercase tracking-wider text-white">
                        Special Discount
                      </span>

                      <div className="mt-1 flex h-12 w-20 items-center justify-center rounded-full bg-[#FFF9E9] sm:h-14 sm:w-24">
                        <span className="text-2xl font-black text-red-700 sm:text-3xl">
                          {discountPercentage}%
                        </span>
                      </div>

                      <span className="mt-1 rounded-full bg-[#D8F36A] px-3 py-0.5 text-[10px] font-black text-red-800">
                        OFF
                      </span>
                    </div>
                  </div>
                </div>

                {/* Product Category */}
                <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-green-800 shadow backdrop-blur-sm">
                  {product.category}
                </span>
              </Link>

              {/* Product Information */}
              <div className="px-2 pb-2 pt-4">

                <p className="text-[10px] font-bold uppercase tracking-widest text-green-700">
                  Fresh Grocery Deals
                </p>

                <h3 className="mt-2 min-h-12 break-words text-lg font-extrabold leading-6 text-gray-900">
                  {product.name}
                </h3>

                <p className="mt-2 text-xs text-gray-600">
                  {product.unit} ·{" "}
                  {product.stock > 0
                    ? `${product.stock} available`
                    : "Out of Stock"}
                </p>

                {/* Product Prices */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-green-200 pt-4">

                  <span className="text-xl font-black text-green-800">
                    ৳{product.price}
                  </span>

                  <span className="text-sm text-gray-500 line-through">
                    ৳{product.originalPrice}
                  </span>

                  <span className="rounded-full bg-[#FFF9E9] px-2 py-1 text-[10px] font-extrabold text-red-700">
                    Save ৳{savings}
                  </span>
                </div>

                {/* Shop Now */}
                <Link
                  href={`/shop/${product._id}`}
                  className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#365B0B] px-4 py-3 text-sm font-black text-white transition-all duration-300 hover:bg-green-800 hover:shadow-lg active:scale-95"
                >
                  SHOP NOW
                  <ArrowRight size={17} />
                </Link>

              </div>
            </motion.article>
          );
        })}
      </div>


    ) : (
      <div className="rounded-2xl border border-green-100 bg-white px-5 py-12 text-center">
        <Sparkles className="mx-auto text-green-600" size={36} />

        <h3 className="mt-4 text-xl font-bold text-gray-900">
          More Deals Coming Soon!
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Stay tuned for exciting discounts on your favourite groceries.
        </p>
      </div>
    )}

        {/* Carousel Dots */}
    {!loadingProducts &&
      !productError &&
      discountedProducts.length > 0 && (
        <div className="mt-5 flex items-center justify-center gap-2">
          {[0, 1, 2, 3].map((dot) => (
            <button
              key={dot}
              type="button"
              aria-label={`Go to offer position ${dot + 1}`}
              onClick={() => {
                const carousel = offersCarouselRef.current;
                if (!carousel) return;

                const maxScroll =
                  carousel.scrollWidth - carousel.clientWidth;

                carousel.scrollTo({
                  left: (maxScroll * dot) / 3,
                  behavior: "smooth",
                });

                setActiveOfferDot(dot);
              }}
              className={`h-2.5 rounded-full transition-all duration-500 ${
                activeOfferDot === dot
                  ? "w-5 bg-green-700"
                  : "w-2.5 bg-green-300 hover:bg-green-500"
              }`}
            />
          ))}
        </div>
      )}

     

    {/* Bottom CTA */}
    <div className="mt-6 text-center">
      <Link
        href="/shop"
        className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#365B0B] px-8 py-3.5 text-sm font-extrabold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-green-800 hover:shadow-xl"
      >
        Explore All Products
        <ArrowRight size={18} />
      </Link>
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
