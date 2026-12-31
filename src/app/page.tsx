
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
  
  Leaf,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Sparkles,
   Wallet,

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


const testimonials = [
  {
    name: "Nusrat Jahan",
    role: "Teacher",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
    review: "GreenBasket makes my busy days easier. I can find fresh groceries and everyday essentials conveniently.",
  },
  {
    name: "Tanvir Ahmed",
    role: "Entrepreneur",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
    review: "A convenient shopping experience with a nice selection of everyday grocery products.",
  },
  {
    name: "Farhana Akter",
    role: "Service Holder",
    image: "https://randomuser.me/api/portraits/women/68.jpg",
    review: "Online grocery shopping saves valuable time after a busy day at work.",
  },
  {
    name: "Mahmud Hasan",
    role: "Banker",
    image: "https://randomuser.me/api/portraits/men/46.jpg",
    review: "I appreciate having daily grocery essentials available in one convenient place.",
  },
  {
    name: "Dr. Samia Rahman",
    role: "Doctor",
    image: "https://randomuser.me/api/portraits/women/65.jpg",
    review: "A simple and convenient way to shop for everyday food and household essentials.",
  },
  {
    name: "Ayesha Siddika",
    role: "Housewife",
    image: "https://randomuser.me/api/portraits/women/26.jpg",
    review: "Finding different grocery essentials together makes managing household shopping easier.",
  },
  {
    name: "Sabbir Hossain",
    role: "Student",
    image: "https://randomuser.me/api/portraits/men/75.jpg",
    review: "I like the convenience of browsing grocery products online whenever I need them.",
  },
  {
    name: "Maliha Chowdhury",
    role: "Freelancer",
    image: "https://randomuser.me/api/portraits/women/21.jpg",
    review: "Shopping online is helpful when my work schedule gets busy.",
  },
  {
    name: "Rafiul Islam",
    role: "Business Owner",
    image: "https://randomuser.me/api/portraits/men/52.jpg",
    review: "A useful platform for exploring everyday grocery products without visiting multiple shops.",
  },
  {
    name: "Sharmin Sultana",
    role: "Homemaker",
    image: "https://randomuser.me/api/portraits/women/50.jpg",
    review: "It is convenient to browse different grocery categories from home.",
  },
  {
    name: "Abdul Karim",
    role: "Retired Professional",
    image: "https://randomuser.me/api/portraits/men/65.jpg",
    review: "The online shopping experience makes finding daily essentials more convenient.",
  },
];


const benefits = [
  {
    icon: Leaf,
    title: "Fresh & Quality Products",
    description: "Enjoy fresh, carefully selected, and quality groceries for your family.",
  },
  {
    icon: Wallet,
    title: "Affordable Prices",
    description: "Shop for everyday essentials at great prices that fit your budget.",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    description: "Get your groceries delivered fresh and quickly to your doorstep.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment System",
    description: "Enjoy safe and secure payments for a worry-free shopping experience.",
  },
];


export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [direction, setDirection] = useState(1);


  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  const [activeOfferDot, setActiveOfferDot] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [activeComboIndex, setActiveComboIndex] = useState(0);
  const [activeComboDot, setActiveComboDot] = useState(0);

  const offersCarouselRef = useRef<HTMLDivElement>(null);
  const comboCarouselRef = useRef<HTMLDivElement>(null);

  const currentSlide = slides[activeSlide];
// Automatically change Hero slides every 5 seconds.
useEffect(() => {
  const sliderInterval = setInterval(() => {
    setDirection(1);
    setActiveSlide((previous) => (previous + 1) % slides.length);
  }, 5000);

  return () => clearInterval(sliderInterval);
}, []);
  const featuredProducts = products.slice(0, 4);

  // Fetch products from the server
useEffect(() => {
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      setProductError("");

      const response = await fetch(
        `${API_URL}/products?page=1&limit=50`
      );

      if (!response.ok) {
        throw new Error(`Failed to load products (${response.status})`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Could not load products.");
      }

      setProducts(data.products || []);
    } catch (error) {
      console.error("Product loading error:", error);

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

  const discountedProducts = products.filter(
    (product) =>
      product.originalPrice !== undefined &&
      product.originalPrice > product.price
  );

  const discountedComboProducts = products.filter(
    (product) =>
      product.originalPrice !== undefined &&
      product.originalPrice > product.price &&
      product.stock > 0
  );


const comboSets: Product[][] = [];

for (let i = 0; i + 1 < discountedComboProducts.length; i += 2) {
  const items = discountedComboProducts.slice(i, i + 2);
  comboSets.push(items);
}
  const nextSlide = () => {
    setDirection(1);
    setActiveSlide((previous) => (previous + 1) % slides.length);
  };

  const previousSlide = () => {
    setDirection(-1);
    setActiveSlide(
      (previous) => (previous - 1 + slides.length) % slides.length
    );
  };

  const showCombo = (index: number) => {
    const total = discountedComboProducts.length;
    if (!total) return;

    const nextIndex = (index + total) % total;
    setActiveComboIndex(nextIndex);

    const container = comboCarouselRef.current;
    const card = container?.children[nextIndex] as HTMLElement | undefined;

    if (container && card) {
      container.scrollTo({
        left: card.offsetLeft - container.offsetLeft,
        behavior: "smooth",
      });
    }
  };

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
            ? product.store.storeName ||
              product.store.name ||
              "GreenBasket Store"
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

 
  // Automatically change customer reviews every 5 seconds.
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial(
        (current) => (current + 3) % testimonials.length
      );
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  // Fetch products.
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

  // Automatically scroll Combo cards every 5 seconds.
useEffect(() => {
  if (comboSets.length <= 1) return;

  const timer = setInterval(() => {
    setActiveComboIndex((current) => {
      const next = (current + 1) % comboSets.length;

      const container = comboCarouselRef.current;
      const card = container?.children[next] as HTMLElement | undefined;

      if (container && card) {
        container.scrollTo({
          left: card.offsetLeft - container.offsetLeft,
          behavior: "smooth",
        });
      }

      return next;
    });
  }, 5000);

  return () => clearInterval(timer);
}, [comboSets.length]);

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

  // Update active Special Offers dot while scrolling.
  useEffect(() => {
    const carousel = offersCarouselRef.current;
    if (!carousel) return;

    const updateActiveDot = () => {
      const maxScroll = carousel.scrollWidth - carousel.clientWidth;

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


  return (
    <div className="overflow-hidden bg-[#FCFDF9] text-gray-800">


     


{/* Hero Section */}
<section className="relative w-full overflow-hidden pt-0">
  <div
    className="relative h-[432px] w-full overflow-hidden rounded-none bg-green-950"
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
    <div className="relative z-10 flex h-[432px] items-center px-5 py-12 sm:px-10 lg:px-16 xl:px-24">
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
            className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#D8F36A] px-7 py-3.5 text-sm font-bold text-green-950 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white sm:px-8 sm:py-4"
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
            {loadingProducts ? (
        [1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm"
          >
            <div className="h-52 animate-pulse bg-green-100 sm:h-56" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-20 animate-pulse rounded bg-green-100" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-green-100" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
              <div className="mt-4 flex justify-between">
                <div className="h-6 w-16 animate-pulse rounded bg-green-100" />
                <div className="h-10 w-20 animate-pulse rounded-full bg-green-100" />
              </div>
            </div>
          </div>
        ))
      ) : productError ? (
        <p className="col-span-full py-8 text-center text-sm text-red-600">
          Unable to load featured products. Please try again later.
        </p>
      ) : featuredProducts.length === 0 ? (
        <p className="col-span-full py-8 text-center text-sm text-gray-500">
          No featured products available right now.
        </p>
      ) : null}
      {!loadingProducts && !productError && featuredProducts.map((product, index) => (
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

              <motion.button
  type="button"
  disabled={product.stock <= 0}
  onClick={() => handleAddToCart(product)}
  whileHover={product.stock > 0 ? { scale: 1.05 } : undefined}
  whileTap={product.stock > 0 ? { scale: 0.95 } : undefined}
  transition={{ duration: 0.2 }}
  className="flex h-10 items-center gap-2 rounded-full bg-green-700 px-4 text-xs font-bold text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400 sm:text-sm"
>
  <ShoppingCart size={15} />
  {product.stock > 0 ? "Add" : "Out of Stock"}
</motion.button>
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
          
          title: "Browse Products",
          description:
            "Explore fresh fruits, vegetables and everyday essentials from our collection.",
          image:
            "https://assets1.canadiangrocer.com/images/v/max_width_1440/2021-06/Vegetables%20online%20LanKS%20Shutterstock%20teaser.jpg",
          alt: "Fresh vegetables and grocery shopping",
          icon: ShoppingCart,
        },
        {
        
          title: "Place Your Order",
          description:
            "Choose your favourite products, add them to your cart and complete checkout.",
          image:
            "https://framerusercontent.com/images/fRZJk2H1VbIolYrTZgRuyJmmpIc.png?height=500&width=1020",
          alt: "Online grocery shopping on a smartphone",
          icon: ShieldCheck,
        },
        {
         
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
            key={step.title}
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

              
              <div className="absolute bottom-5 left-5 flex h-12 w-12 items-center justify-center rounded-2xl xl:bg-[#B9E4A5] text-green-950 shadow-lg">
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

              <div className="mt-6 h-1 w-12 rounded-full xl:bg-[#B9E4A5] transition-all duration-500 group-hover:w-20" />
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

                      <span className="mt-1 rounded-full xl:bg-[#B9E4A5] px-3 py-0.5 text-[10px] font-black text-red-800">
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
<motion.div
  whileHover={{ y: -2 }}
  whileTap={{ scale: 0.97 }}
  transition={{ duration: 0.2 }}
  className="mt-5"
>
  <Link
    href={`/shop/${product._id}`}
    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-black text-white transition-all duration-300 hover:bg-green-800 hover:shadow-lg"
  >
    SHOP NOW
    <ArrowRight size={17} />
  </Link>
</motion.div>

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
        className="inline-flex min-h-12 items-center gap-3 rounded-full bg-green-700 px-8 py-3.5 text-sm font-extrabold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-green-800 hover:shadow-xl"
      >
        Explore All Products
        <ArrowRight size={18} />
      </Link>
    </div>

  </div>
</section>






{/* Premium Grocery Combo Deals */}
<section className="overflow-hidden bg-[#F3F7ED] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
  <div className="mx-auto max-w-7xl">
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-10 text-center"
    >
      <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-xs font-bold uppercase tracking-widest text-green-700">
        <Sparkles size={15} />
            Combo Deals
      </span>

      <h2 className="mt-4 text-2xl font-extrabold text-gray-900 sm:text-3xl lg:text-4xl">
        Exclusive Combo Deals
      </h2>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600 sm:text-base">
        Discover our special grocery combo packs at great prices.
      </p>
    </motion.div>

    {loadingProducts ? (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
    {[1, 2, 3, 4].map((item) => (
      <div
        key={item}
        className="overflow-hidden rounded-3xl border border-green-100 bg-white p-3 shadow-sm"
      >
        <div className="h-52 animate-pulse rounded-2xl bg-green-100" />
        <div className="space-y-3 p-4">
          <div className="h-4 w-3/4 animate-pulse rounded bg-green-100" />
          <div className="h-5 w-1/2 animate-pulse rounded bg-green-100" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-green-100" />
        </div>
      </div>
    ))}
  </div>
) : productError ? (
  <p className="py-10 text-center text-sm text-red-600">
    Unable to load combo deals. Please try again later.
  </p>
) : comboSets.length > 0 ? (
      <>
       <div
  ref={comboCarouselRef}
  onScroll={(event) => {
  const carousel = event.currentTarget;
  const maxScroll = carousel.scrollWidth - carousel.clientWidth;

  if (maxScroll <= 0) {
    setActiveComboDot(0);
    return;
  }

  const progress = carousel.scrollLeft / maxScroll;
  setActiveComboDot(Math.min(3, Math.round(progress * 3)));
}}
  className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
>
          {comboSets.map((items, index) => {
            const originalTotal = items.reduce(
              (sum, item) => sum + (item.originalPrice || item.price),
              0
            );

            const comboTotal = items.reduce(
              (sum, item) => sum + item.price,
              0
            );

            const savings = originalTotal - comboTotal;

            const discount =
              originalTotal > 0
                ? Math.round((savings / originalTotal) * 100)
                : 0;

            const comboId = items.map((item) => item._id).join("-");

            const comboName = items
  .map((item) => item.name)
  .join(" + ");
            const imageGrid =
              items.length === 2
                ? "grid-cols-2"
                : items.length === 3
                  ? "grid-cols-3"
                  : "grid-cols-2";

            return (
              <motion.article
                key={comboId}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              whileHover={{ y: -5 }}
className="group w-full min-w-0 shrink-0 basis-full snap-start overflow-hidden rounded-3xl border border-green-100 bg-[#EEF0DC] p-3 shadow-md transition-all duration-300 hover:border-green-200 hover:shadow-xl sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-4.5rem)/4)]">
                {/* Product Image Area */}
                <div className="relative h-52 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#FAFCF6] to-[#EDF4E7]">

                  {/* Offer Badges */}
                  <div className="absolute left-3 right-3 top-3 z-30 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-700 px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-wide text-white shadow sm:text-[10px]">
                      <Sparkles size={11} />
                      COMBO OFFER
                    </span>

                    <span className="rounded-full bg-orange-500 px-2.5 py-1.5 text-[9px] font-extrabold text-white shadow sm:text-[10px]">
                      SAVE {discount}%
                    </span>
                  </div>

                  {/* Product Images: 2, 3 or 4 */}
                  <div
                    className={`absolute inset-x-3 bottom-3 top-12 grid ${imageGrid} items-center gap-2`}
                  >
                    {items.map((item) => (
                      <div
                        key={item._id}
                        className="flex h-full min-w-0 items-center justify-center overflow-hidden rounded-xl bg-white/90 p-1.5 shadow-sm"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Thin Red Satin Ribbon */}
<div className="pointer-events-none absolute left-0 right-0 bottom-[15%] z-10 h-[8px] bg-gradient-to-b from-[#FF7770] via-[#D71920] to-[#A80710] shadow-sm sm:h-[9px]">
  <div className="absolute inset-x-0 top-0 h-px bg-white/35" />
</div>

                  {/* Elegant Red Bow */}
                  <div className="pointer-events-none absolute bottom-[calc(15%-18px)] left-1/2 z-20 h-[38px] w-[66px] -translate-x-1/2 sm:h-[42px] sm:w-[74px]">
                    <svg
                      viewBox="0 0 120 70"
                      className="h-full w-full drop-shadow-md"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <linearGradient
                          id={`red-bow-${index}`}
                          x1="0"
                          y1="0"
                          x2="1"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#FF9B91" />
                          <stop offset="45%" stopColor="#E3232B" />
                          <stop offset="100%" stopColor="#9F0710" />
                        </linearGradient>
                      </defs>

                      {/* Left Loop */}
                      <path
                        d="M55 28 C38 2 5 7 13 29 C18 43 40 43 57 35 Z"
                        fill={`url(#red-bow-${index})`}
                        stroke="#A80710"
                        strokeWidth="1.5"
                      />

                      {/* Right Loop */}
                      <path
                        d="M65 28 C82 2 115 7 107 29 C102 43 80 43 63 35 Z"
                        fill={`url(#red-bow-${index})`}
                        stroke="#A80710"
                        strokeWidth="1.5"
                      />

                      {/* Left Tail */}
                      <path
                        d="M53 36 L37 67 L57 57 L62 67 L64 36 Z"
                        fill={`url(#red-bow-${index})`}
                        stroke="#A80710"
                        strokeWidth="1.3"
                      />

                      {/* Right Tail */}
                      <path
                        d="M67 36 L83 67 L63 57 L58 67 L56 36 Z"
                        fill={`url(#red-bow-${index})`}
                        stroke="#A80710"
                        strokeWidth="1.3"
                      />

                      {/* Center Knot */}
                      <rect
                        x="53"
                        y="23"
                        width="14"
                        height="20"
                        rx="5"
                        fill={`url(#red-bow-${index})`}
                        stroke="#970710"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M57 26 L57 39"
                        stroke="#FFC0B8"
                        strokeWidth="1.5"
                        opacity=".7"
                      />
                    </svg>
                  </div>
                </div>

                {/* Combo Information */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 leading-snug whitespace-normal break-words text-center">
  {comboName}
</h3>
                  {/* Current and Original Price */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-xl font-extrabold text-green-800 sm:text-2xl">
                      ৳{comboTotal.toLocaleString("en-BD")}
                    </span>

                    {savings > 0 && (
                      <span className="text-sm font-medium text-gray-400 line-through">
                        ৳{originalTotal.toLocaleString("en-BD")}
                      </span>
                    )}
                  </div>

                  {savings > 0 && (
                    <p className="mt-2 text-xs font-bold text-green-700">
                      You Save ৳{savings.toLocaleString("en-BD")}
                    </p>
                  )}

                  <Link
                    href={`/combos/${comboId}`}
                    className="mt-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-black text-white transition-all duration-300 hover:bg-green-800 hover:shadow-lg active:scale-95"
                  >
                    View Details
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>

       {/* Exactly Four Carousel Dots */}
<div className="mt-5 flex items-center justify-center gap-2">
  {[0, 1, 2, 3].map((dot) => (
    <button
      key={dot}
      type="button"
      aria-label={`Go to combo position ${dot + 1}`}
      onClick={() => {
        const carousel = comboCarouselRef.current;
        if (!carousel) return;

        const maxScroll =
          carousel.scrollWidth - carousel.clientWidth;

        carousel.scrollTo({
          left: (maxScroll * dot) / 3,
          behavior: "smooth",
        });

        setActiveComboDot(dot);
      }}
      className={`h-2.5 rounded-full transition-all duration-500 ${
        activeComboDot === dot
          ? "w-5 bg-green-700"
          : "w-2.5 bg-green-300 hover:bg-green-500"
      }`}
    />
  ))}
</div>
      </>
    ) : (
      <div className="rounded-2xl border border-green-100 bg-white px-5 py-12 text-center">
        <p className="font-semibold text-gray-700">
          More combo offers are coming soon!
        </p>

        <Link
          href="/shop"
          className="mt-3 inline-block text-sm font-bold text-green-700 hover:underline"
        >
          Explore Products
        </Link>
      </div>
    )}
  </div>
</section>


{/* What Our Customers Say */}
<section className="overflow-hidden bg-[#F3F7ED] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
  <div className="mx-auto max-w-7xl">
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mx-auto mb-10 max-w-2xl text-center"
    >
      <span className="inline-flex rounded-full bg-green-100 px-4 py-2 text-xs font-bold uppercase tracking-widest text-green-700">
        Customer Experiences
      </span>
      <h2 className="mt-4 text-2xl font-extrabold text-gray-900 sm:text-3xl lg:text-4xl">
        What Our Customers Say
      </h2>
      <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
        A great grocery shopping experience starts with freshness,
        convenience, and care.
      </p>
    </motion.div>

    <div className="relative">
      <div className="overflow-hidden px-1 py-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTestimonial}
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -35 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 3 }, (_, index) =>
              testimonials[(activeTestimonial + index) % testimonials.length]
            ).map((testimonial, index) => (
              <motion.article
                key={`${testimonial.name}-${activeTestimonial}`}
                whileHover={{ y: -6 }}
                className="flex min-h-[290px] flex-col rounded-2xl border border-green-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl"
              >
                <div className="flex gap-1 text-lg text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star}>★</span>
                  ))}
                </div>

                <p className="mt-5 flex-1 text-sm leading-7 text-gray-600 sm:text-base">
                  “{testimonial.review}”
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-5">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    loading="lazy"
                    className="h-14 w-14 shrink-0 rounded-full border-2 border-green-100 object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-extrabold text-gray-900">
                      {testimonial.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-green-700">
                      {testimonial.role}
                    </p>
                  </div>
                  <span className="ml-auto text-xl font-bold text-green-600">✓</span>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() =>
          setActiveTestimonial((current) =>
            (current - 1 + testimonials.length) % testimonials.length
          )
        }
        aria-label="Previous reviews"
        className="absolute -left-1 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white text-green-700 shadow-lg transition hover:bg-green-600 hover:text-white sm:-left-4 sm:h-12 sm:w-12"
      >
        <ChevronLeft size={22} />
      </button>

      <button
        type="button"
        onClick={() =>
          setActiveTestimonial((current) =>
            (current + 3) % testimonials.length
          )
        }
        aria-label="Next reviews"
        className="absolute -right-1 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-green-200 bg-white text-green-700 shadow-lg transition hover:bg-green-600 hover:text-white sm:-right-4 sm:h-12 sm:w-12"
      >
        <ChevronRight size={22} />
      </button>
    </div>
  </div>
</section>




{/* Why Choose Us */}
<section className="relative overflow-hidden bg-[#F4F9F3] pt-8 pb-14 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-20">
  {/* Background Decorations */}
  <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-green-200/20 blur-3xl" />
  <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-emerald-200/20 blur-3xl" />

  <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

    {/* Section Heading */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="mx-auto mb-12 max-w-2xl text-center sm:mb-16"
    >
      <span className="inline-flex items-center rounded-full border border-green-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-green-700 shadow-sm sm:text-sm">
        The GreenBasket Promise
      </span>

      <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl">
        Why Choose{" "}
        <span className="text-green-700">GreenBasket</span>
      </h2>

      <div className="mx-auto mt-5 h-1.5 w-16 rounded-full bg-green-600" />

      <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-600 sm:text-base">
        We make everyday grocery shopping easier, fresher, and more
        convenient for you.
      </p>
    </motion.div>

    {/* Benefit Cards */}
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-7">
      {benefits.map((benefit, index) => {
        const Icon = benefit.icon;

        return (
          <motion.div
            key={benefit.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.5,
              delay: index * 0.1,
            }}
            whileHover={{ y: -8 }}
            className={`group relative flex h-full flex-col items-center overflow-hidden rounded-3xl border px-6 py-9 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:px-5 sm:py-10 lg:px-5 ${
  [
    "border-green-200 bg-[#E8F5E9] hover:border-green-400",
     "border-sky-200 bg-[#E0F2FE] hover:border-sky-400",
    "border-green-200 bg-[#E8F5E9] hover:border-green-400",
    "border-sky-200 bg-[#E0F2FE] hover:border-sky-400",
  ][index]
}`}
          >
            {/* Top Accent */}
            <div className="absolute left-1/2 top-0 h-1 w-0 -translate-x-1/2 rounded-full bg-green-600 transition-all duration-500 group-hover:w-2/3" />

            {/* Icon */}
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-green-50 to-emerald-100 text-green-700 shadow-sm ring-1 ring-green-100 transition-all duration-300 group-hover:scale-110 group-hover:shadow-md">
              <Icon size={34} strokeWidth={1.8} />
            </div>

            {/* Content */}
            <h3 className="mt-6 text-lg font-extrabold text-gray-900 transition-colors duration-300 group-hover:text-green-700 sm:text-xl">
              {benefit.title}
            </h3>

            <p className="mt-3 max-w-xs text-sm leading-7 text-gray-500">
              {benefit.description}
            </p>

            {/* Bottom Decoration */}
            <div className="mt-6 h-1 w-9 rounded-full bg-green-100 transition-all duration-300 group-hover:w-16 group-hover:bg-green-500" />
          </motion.div>
        );
      })}
    </div>

    {/* Bottom Message */}
    <motion.p
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay: 0.3 }}
      className="mt-10 text-center text-sm font-medium text-green-800 sm:mt-12 sm:text-base"
    >
      Fresh choices. Fair prices. Better everyday living. 💚
    </motion.p>

  </div>
</section>

{/* Newsletter */}
<section className="relative overflow-hidden bg-[#F3F7ED] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
  <div className="pointer-events-none absolute -left-20 top-0 h-52 w-52 rounded-full bg-green-200/30 blur-3xl" />
  <div className="pointer-events-none absolute -right-20 bottom-0 h-52 w-52 rounded-full bg-emerald-200/30 blur-3xl" />

  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
    className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-green-100 bg-white px-5 py-10 text-center shadow-lg sm:px-10 sm:py-14"
  >
    <motion.div
      whileHover={{ scale: 1.1, rotate: 8 }}
      transition={{ duration: 0.3 }}
      className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700 shadow-sm"
    >
      <Leaf size={30} />
    </motion.div>

    <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
      Fresh Updates, Straight to You
    </h2>

    <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
      Stay connected with GreenBasket for fresh arrivals, grocery tips,
      and special offers.
    </p>

    <motion.div
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
      className="mt-7"
    >
      <Link
        href="/register"
        className="inline-flex items-center gap-2 rounded-full bg-green-700 px-8 py-3.5 text-sm font-bold text-white shadow-md transition-colors duration-300 hover:bg-green-800"
      >
        Join GreenBasket <ArrowRight size={17} />
      </Link>
    </motion.div>
  </motion.div>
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
