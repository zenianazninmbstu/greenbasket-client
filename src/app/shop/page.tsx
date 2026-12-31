
"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Leaf,
  Package,
  Heart,
} from "lucide-react";
import { toast } from "sonner";
import { getCartStorageKey } from "@/lib/cart";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

const categories = [
  "All",
  "Fresh Fruits",
  "Vegetables",
  "Dairy & Eggs",
  "Meat & Fish",
  "Bakery",
  "Beverages",
];

const normalizeCategory = (value: string) => {
  const normalized = value.toLowerCase().replace(/[^a-z0-9]/g, "");

  const aliases: Record<string, string> = {
    fruit: "freshfruits",
    fruits: "freshfruits",
    freshfruit: "freshfruits",
    freshfruits: "freshfruits",

    vegetable: "vegetables",
    vegetables: "vegetables",

    dairy: "dairyeggs",
    eggs: "dairyeggs",
    dairyeggs: "dairyeggs",

    meat: "meatfish",
    fish: "meatfish",
    meatfish: "meatfish",

    bakery: "bakery",
    beverages: "beverages",
    drinks: "beverages",
  };

  return aliases[normalized] || normalized;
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

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [minPrice, setMinPrice] = useState("");
const [maxPrice, setMaxPrice] = useState("");
const [inStockOnly, setInStockOnly] = useState(false);
const [currentPage, setCurrentPage] = useState(1);

const itemsPerPage = 8;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/products?page=1&limit=100`
        );

        if (!response.ok) {
          throw new Error("Failed to load products.");
        }

        const data = await response.json();

        if (!data.success) {
          throw new Error(data.message || "Could not load products.");
        }

        setProducts(data.products || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
  const fetchWishlist = async () => {
    const token = localStorage.getItem("greenbasket-token");
    const savedUser = localStorage.getItem("greenbasket-user");

    if (!token || !savedUser) return;

    try {
      const user = JSON.parse(savedUser);

      if (user.role !== "customer") return;

      const response = await fetch(`${API_URL}/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setWishlistIds(
          (data.products || []).map((product: Product) => product._id)
        );
      }
    } catch (error) {
      console.error("Wishlist fetch error:", error);
    }
  };

  fetchWishlist();
}, []);

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const categoryParam = params.get("category");

  if (!categoryParam) return;

  const matchedCategory = categories.find(
    (category) =>
      category !== "All" &&
      normalizeCategory(category) === normalizeCategory(categoryParam)
  );

  if (matchedCategory) {
    setActiveCategory(matchedCategory);
  }
}, []);




const filteredProducts = useMemo(() => {
  const searchTerm = search.trim().toLocaleLowerCase();

  let result = products.filter((product) => {
    const productName = (product.name || "").toLocaleLowerCase();
    const productCategory = (product.category || "").toLocaleLowerCase();
    const productDescription = (product.description || "").toLocaleLowerCase();
    const productUnit = (product.unit || "").toLocaleLowerCase();

    const matchesSearch =
      !searchTerm ||
      productName.includes(searchTerm) ||
      productCategory.includes(searchTerm) ||
      productDescription.includes(searchTerm) ||
      productUnit.includes(searchTerm);

    const matchesCategory =
      activeCategory === "All" ||
      normalizeCategory(product.category) ===
        normalizeCategory(activeCategory);

    const matchesMinPrice =
      minPrice === "" || product.price >= Number(minPrice);

    const matchesMaxPrice =
      maxPrice === "" || product.price <= Number(maxPrice);

    const matchesStock = !inStockOnly || product.stock > 0;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesStock
    );
  });

  if (sort === "low") {
    result = [...result].sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    result = [...result].sort((a, b) => b.price - a.price);
  }

  return result;
}, [
  products,
  search,
  activeCategory,
  sort,
  minPrice,
  maxPrice,
  inStockOnly,
]);


const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

const paginatedProducts = filteredProducts.slice(
  (currentPage - 1) * itemsPerPage,
  currentPage * itemsPerPage
);

useEffect(() => {
  setCurrentPage(1);
}, [search, activeCategory, sort, minPrice, maxPrice, inStockOnly]);

const handleWishlist = async (product: Product) => {
  const token = localStorage.getItem("greenbasket-token");
  const savedUser = localStorage.getItem("greenbasket-user");

  if (!token || !savedUser) {
    toast.error("Please login to use wishlist.");
    return;
  }

  try {
    const user = JSON.parse(savedUser);

    if (user.role !== "customer") {
      toast.error("Wishlist is available for customers only.");
      return;
    }

    const isSaved = wishlistIds.includes(product._id);

    const response = await fetch(
      `${API_URL}/wishlist/${product._id}`,
      {
        method: isSaved ? "DELETE" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Wishlist update failed.");
    }

    setWishlistIds(
      (data.products || []).map((item: Product) => item._id)
    );

    toast.success(
      isSaved ? "Removed from wishlist!" : "Added to wishlist!"
    );
  } catch (error) {
    toast.error(
      error instanceof Error
        ? error.message
        : "Something went wrong."
    );
  }
};


  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      toast.error("This product is out of stock.");
      return;
    }

    try {
      const cartKey = getCartStorageKey();
const savedCart = localStorage.getItem(cartKey);
      const cart: CartItem[] = savedCart ? JSON.parse(savedCart) : [];

      const existingItem = cart.find((item) => item.id === product._id);

      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          toast.error("Maximum available stock reached.");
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

      toast.success(`${product.name} added to cart!`);
    } catch {
      toast.error("Could not add product to cart.");
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAF7]">
      
<section className="relative overflow-hidden bg-gradient-to-br from-[#103D30] via-[#174C3C] to-[#0D3328] px-4 py-10 text-white sm:py-14 lg:py-16">
  <div className="mx-auto grid max-w-7xl items-center gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">

    {/* LEFT: Hero Content */}
    <motion.div
      initial={{ opacity: 0, x: -25 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7 }}
      className="relative z-10"
    >
      <div className="mb-4 flex items-center gap-2 text-sm font-bold text-green-200">
        <Leaf size={18} />
        FRESHNESS DELIVERED
      </div>

      <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl xl:text-6xl">
        Explore Our{" "}
        <span className="text-[#B9E4A5]">Fresh</span> Market
      </h1>

      <p className="mt-5 max-w-xl text-sm leading-7 text-green-100 sm:text-base">
        Discover fresh fruits, vegetables, dairy products and everyday
        essentials at great prices. Quality groceries, delivered with care.
      </p>

     
{/* Search + Cart */}
<div className="mt-7 flex flex-col gap-3 sm:flex-row">
  <form
    onSubmit={(event) => {
      event.preventDefault();
      setCurrentPage(1);
      document.getElementById("shop-products")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }}
    className="flex min-w-0 flex-1 gap-2"
  >
    <div className="relative min-w-0 flex-1">
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        size={20}
      />
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search products or categories..."
        className="h-12 w-full rounded-xl border border-white/20 bg-white px-12 text-sm text-gray-800 outline-none transition focus:ring-4 focus:ring-green-300/30"
      />
    </div>

    <button
      type="submit"
      className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C5E8B2] px-4 text-sm font-bold text-[#174C3C] transition hover:bg-white sm:px-5"
    >
      <Search size={18} />
      <span>Search</span>
    </button>
  </form>

  <Link
    href="/cart"
    className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[#174C3C] transition hover:bg-[#C5E8B2]"
  >
    <ShoppingCart size={18} />
    View Cart
  </Link>
</div>

    </motion.div>

    {/* RIGHT: Vegetable Basket */}
    <motion.div
      initial={{ opacity: 0, x: 30, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="relative mx-auto flex w-full max-w-md items-center justify-center lg:max-w-none"
    >
      <div className="absolute h-64 w-64 rounded-full bg-green-400/10 blur-3xl sm:h-80 sm:w-80" />

      <motion.img
        src="/images/vegetable-basket.png"
        alt="Basket full of fresh vegetables"
        whileHover={{ scale: 1.04, y: -5 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 h-56 w-full object-contain sm:h-72 lg:h-[340px] xl:h-[390px]"
      />
    </motion.div>

  </div>
</section>


      <section
  id="shop-products"
  className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10 sm:py-14"
>
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="text-sm font-semibold text-[#39815F]">
              OUR COLLECTION
            </p>
            <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Shop Fresh Products
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Find everything you need for your kitchen.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <SlidersHorizontal size={17} />
              Sort by:
            </div>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-11 rounded-lg border border-gray-200 bg-white px-4 text-sm text-gray-700 outline-none focus:border-[#39815F]"
            >
              <option value="featured">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>
        </div>


<div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
  <span className="text-sm font-semibold text-gray-700">
    Price Range:
  </span>

  <input
    type="number"
    min="0"
    placeholder="Min Price"
    value={minPrice}
    onChange={(e) => setMinPrice(e.target.value)}
    className="h-10 w-28 rounded-lg border border-gray-200 px-3 text-sm"
  />

  <input
    type="number"
    min="0"
    placeholder="Max Price"
    value={maxPrice}
    onChange={(e) => setMaxPrice(e.target.value)}
    className="h-10 w-28 rounded-lg border border-gray-200 px-3 text-sm"
  />

  <label className="flex items-center gap-2 text-sm text-gray-700">
    <input
      type="checkbox"
      checked={inStockOnly}
      onChange={(e) => setInStockOnly(e.target.checked)}
      className="h-4 w-4 accent-green-700"
    />
    In Stock Only
  </label>
</div>


        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${
                activeCategory === category
                  ? "bg-[#174C3C] text-white shadow-md"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-[#39815F] hover:text-[#174C3C]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mb-5 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-900">
              {filteredProducts.length}
            </span>{" "}
            products
          </p>
        </div>

       
{loading ? (
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: 8 }).map((_, index) => (
      <div
        key={index}
        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
      >
        {/* Product Image Skeleton */}
        <div className="relative h-56 animate-pulse bg-gray-200">
          <div className="absolute right-3 top-3 h-10 w-10 rounded-full bg-gray-300" />
        </div>

        {/* Product Information Skeleton */}
        <div className="space-y-4 p-4 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-3 w-24 rounded-full bg-gray-200" />
            <div className="h-3 w-16 rounded-full bg-gray-200" />
          </div>

          <div className="h-5 w-3/4 rounded-full bg-gray-200" />

          <div className="h-3 w-1/2 rounded-full bg-gray-200" />

          <div className="h-6 w-20 rounded-full bg-gray-200" />

          {/* Add to Cart Button Skeleton */}
          <div className="h-11 w-full rounded-lg bg-gray-200" />

          {/* View Details Button Skeleton */}
          <div className="h-11 w-full rounded-lg bg-gray-100" />
        </div>
      </div>
    ))}
  </div>
) : error ? (


          <div className="rounded-2xl border border-red-200 bg-white px-5 py-16 text-center">
            <Package className="mx-auto text-red-400" size={42} />
            <h3 className="mt-4 text-lg font-bold text-gray-800">
              Unable to load products
            </h3>
            <p className="mt-2 text-sm text-gray-500">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#174C3C] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginatedProducts.map((product, index) => {
              const oldPrice = product.originalPrice || 0;
              const discount =
                oldPrice > product.price
                  ? Math.round(((oldPrice - product.price) / oldPrice) * 100)
                  : 0;

              return (
                <motion.article
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: index * 0.04 }}
                  whileHover={{ y: -5 }}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-xl"
                >
                 <Link
  href={`/shop/${product._id}`}
  className="relative block h-56 overflow-hidden bg-gray-100"
>
  <img
    src={product.image}
    alt={product.name}
    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
    onError={(event) => {
      event.currentTarget.onerror = null;
      event.currentTarget.src =
        "https://images.unsplash.com/photo-1590502593747-42a996133562?w=900&q=90";
    }}
  />

  <button
  type="button"
  onClick={() => handleWishlist(product)}
  aria-label={
    wishlistIds.includes(product._id)
      ? "Remove from wishlist"
      : "Add to wishlist"
  }
  title="Wishlist"
  className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110"
>
  <Heart
    size={21}
    className={
      wishlistIds.includes(product._id)
        ? "fill-red-500 text-red-500"
        : "text-gray-600"
    }
  />
</button>

  {discount > 0 && (
    <span className="absolute left-3 top-3 rounded-full bg-[#174C3C] px-3 py-1.5 text-xs font-semibold text-white">
      {discount}% OFF
    </span>
  )}

  {product.stock === 0 && (
    <div className="absolute inset-0 flex items-center justify-center bg-black/45">
      <span className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-red-600">
        Out of Stock
      </span>
    </div>
  )}
</Link>
                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#39815F]">
                        {product.category}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          product.stock > 0
                            ? "text-green-600"
                            : "text-red-500"
                        }`}
                      >
                        {product.stock > 0
                          ? `${product.stock} available`
                          : "Unavailable"}
                      </span>
                    </div>

                    <Link href={`/shop/${product._id}`}>
                      <h3 className="line-clamp-1 text-lg font-bold text-gray-900 hover:text-[#39815F]">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mt-1 text-xs text-gray-500">
                      GreenBasket Store · {product.unit}
                    </p>

                    <div className="mt-4 flex items-center gap-2">
                      <span className="text-xl font-bold text-[#174C3C]">
                        ৳{product.price}
                      </span>
                      {oldPrice > product.price && (
                        <span className="text-sm text-gray-400 line-through">
                          ৳{oldPrice}
                        </span>
                      )}
                    </div>

                    <button
                      disabled={product.stock === 0}
                      onClick={() => handleAddToCart(product)}
                      className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#174C3C] text-sm font-semibold text-white transition hover:bg-[#10392D] disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      <ShoppingCart size={17} />
                      {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                    </button>

                   <Link
  href={`/shop/${product._id}`}
  className="mt-2 flex h-11 w-full items-center justify-center rounded-lg border border-[#174C3C] text-sm font-semibold text-[#174C3C] transition hover:bg-[#174C3C] hover:text-white"
>
  View Details
</Link>

                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <Package className="mx-auto text-gray-400" size={42} />
            <h3 className="mt-4 text-lg font-bold text-gray-800">
              No products found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try another search term or select a different category.
            </p>
            <button
              onClick={() => {
  setSearch("");
  setActiveCategory("All");
  setSort("featured");
  setMinPrice("");
  setMaxPrice("");
  setInStockOnly(false);
  setCurrentPage(1);
}}
              className="mt-5 rounded-lg bg-[#174C3C] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Clear Filters
            </button>
          </div>
        )}

{!loading && !error && totalPages > 1 && (
  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
    <button
      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
      disabled={currentPage === 1}
      className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
    >
      Previous
    </button>

    {Array.from({ length: totalPages }, (_, index) => index + 1).map(
      (page) => (
        <button
          key={page}
          onClick={() => setCurrentPage(page)}
          className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold ${
            currentPage === page
              ? "bg-[#174C3C] text-white"
              : "border bg-white text-gray-700"
          }`}
        >
          {page}
        </button>
      )
    )}

    <button
      onClick={() =>
        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
      }
      disabled={currentPage === totalPages}
      className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
    >
      Next
    </button>
  </div>
)}

      </section>
    </main>
  );
}
