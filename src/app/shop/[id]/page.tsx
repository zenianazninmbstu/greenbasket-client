
"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCartStorageKey } from "@/lib/cart";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Leaf,
  Package,
  Star,
  Pencil,
  Trash2,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

type ProductStore = {
  _id?: string;
  name?: string;
  storeName?: string;
};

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
  store: ProductStore | string;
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

type ReviewUser = {
  _id?: string;
  id?: string;
  name?: string;
  profileImage?: string;
};

type Review = {
  _id: string;
  product: string;
  user: ReviewUser | string;
  rating: number;
  comment: string;
  createdAt: string;
};

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [authChecked, setAuthChecked] = useState(false);

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [currentUserId, setCurrentUserId] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [editingReviewId, setEditingReviewId] = useState<string | null>(
    null
  );
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);

  // Check authentication before loading product details.
  useEffect(() => {
    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/shop/${id}`)}`
      );
      return;
    }

    setAuthChecked(true);
  }, [id, router]);

  // Fetch product details after authentication.
  useEffect(() => {
    if (!authChecked) return;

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
  }, [id, authChecked]);

  // Load logged-in customer information.
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("greenbasket-user");

      if (savedUser) {
        const user = JSON.parse(savedUser);
        setCurrentUserId(user._id || user.id || "");
      }
    } catch {
      setCurrentUserId("");
    }
  }, []);

  // Fetch product reviews.
  const fetchReviews = async () => {
    try {
      setReviewsLoading(true);

      const response = await fetch(
        `${API_URL}/reviews/product/${id}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load reviews.");
      }

      setReviews(data.data?.reviews || []);
      setAverageRating(data.data?.averageRating || 0);
      setTotalReviews(data.data?.totalReviews || 0);
    } catch (err) {
      console.error("Review loading error:", err);
      setReviews([]);
      setAverageRating(0);
      setTotalReviews(0);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  // Add product to cart.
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
          store:
            typeof product.store === "object" && product.store
              ? product.store.storeName ||
                product.store.name ||
                "GreenBasket Store"
              : "GreenBasket Store",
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

  // Submit or update a review.
  const handleReviewSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login to write a review.");
      return;
    }

    if (rating < 1 || rating > 5) {
      toast.error("Please select a rating.");
      return;
    }

    if (comment.trim().length < 3) {
      toast.error("Review must be at least 3 characters.");
      return;
    }

    try {
      setSubmittingReview(true);

      const endpoint = editingReviewId
        ? `${API_URL}/reviews/${editingReviewId}`
        : `${API_URL}/reviews/product/${id}`;

      const response = await fetch(endpoint, {
        method: editingReviewId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit review.");
      }

      toast.success(
        editingReviewId
          ? "Review updated successfully!"
          : "Review submitted successfully!"
      );

      setComment("");
      setRating(0);
      setEditingReviewId(null);

      await fetchReviews();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  // Edit own review.
  const handleEditReview = (review: Review) => {
    setEditingReviewId(review._id);
    setRating(review.rating);
    setComment(review.comment);

    document
      .getElementById("review-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Delete own review.
  const handleDeleteReview = async (reviewId: string) => {
    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login first.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/reviews/${reviewId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete review.");
      }

      toast.success("Review deleted successfully!");
      setReviewToDelete(null);

      if (editingReviewId === reviewId) {
        setEditingReviewId(null);
        setComment("");
        setRating(0);
      }

      await fetchReviews();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  };

  // Wait until authentication check is complete.
  if (!authChecked || loading) {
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

  // Get actual store information.
  const storeName =
    typeof product.store === "object" && product.store
      ? product.store.storeName ||
        product.store.name ||
        "GreenBasket Store"
      : "GreenBasket Store";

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

        {/* Product Details */}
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
                {storeName}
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

            {/* Product Rating Summary */}
            <div className="mt-4 flex items-center gap-2">
              <div className="flex items-center gap-0.5 text-yellow-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={17}
                    fill={
                      star <= Math.round(averageRating)
                        ? "currentColor"
                        : "none"
                    }
                  />
                ))}
              </div>

              <span className="text-sm font-semibold text-gray-700">
                {averageRating > 0
                  ? averageRating.toFixed(1)
                  : "No ratings"}
              </span>

              <span className="text-sm text-gray-500">
                ({totalReviews} reviews)
              </span>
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

        {/* Reviews and Ratings */}
        <section className="mt-12 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <MessageSquare className="text-[#174C3C]" size={23} />
                <h2 className="text-2xl font-bold text-gray-900">
                  Customer Reviews
                </h2>
              </div>

              <p className="mt-2 text-sm text-gray-500">
                Share your experience with this product.
              </p>
            </div>

            <div className="rounded-xl bg-green-50 px-5 py-3 text-center">
              <p className="text-2xl font-bold text-[#174C3C]">
                {averageRating.toFixed(1)} / 5
              </p>

              <div className="mt-1 flex justify-center text-yellow-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={15}
                    fill={
                      star <= Math.round(averageRating)
                        ? "currentColor"
                        : "none"
                    }
                  />
                ))}
              </div>

              <p className="mt-1 text-xs text-gray-500">
                {totalReviews} customer reviews
              </p>
            </div>
          </div>

          {/* Review Form */}
          <div
            id="review-form"
            className="mt-7 rounded-2xl border border-green-100 bg-[#F8FAF7] p-5 sm:p-6"
          >
            <h3 className="text-lg font-bold text-gray-900">
              {editingReviewId ? "Edit Your Review" : "Write a Review"}
            </h3>

            {!currentUserId ? (
              <p className="mt-3 text-sm text-gray-600">
                Please{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#174C3C] underline"
                >
                  login
                </Link>{" "}
                as a customer to submit a review.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4">
                <label className="text-sm font-semibold text-gray-700">
                  Your Rating
                </label>

                <div className="mt-3 flex items-center gap-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      aria-pressed={rating === star}
                      className="cursor-pointer rounded-md p-1 transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <Star
                        size={32}
                        strokeWidth={2}
                        fill={star <= rating ? "#EAB308" : "transparent"}
                        color={star <= rating ? "#EAB308" : "#9CA3AF"}
                      />
                    </button>
                  ))}

                  <span className="ml-2 text-sm font-bold text-gray-700">
                    {rating}/5
                  </span>
                </div>

                <label
                  htmlFor="review-comment"
                  className="mt-5 block text-sm font-semibold text-gray-700"
                >
                  Your Review
                </label>

                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Share your experience with this product..."
                  rows={4}
                  maxLength={1000}
                  required
                  minLength={3}
                  className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {comment.length}/1000 characters
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#174C3C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#10392D] disabled:opacity-60"
                  >
                    {submittingReview && (
                      <Loader2 size={17} className="animate-spin" />
                    )}

                    {editingReviewId ? "Update Review" : "Submit Review"}
                  </button>

                  {editingReviewId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingReviewId(null);
                        setComment("");
                        setRating(0);
                      }}
                      className="rounded-xl border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Review List */}
          <div className="mt-8">
            <h3 className="mb-5 text-lg font-bold text-gray-900">
              All Reviews ({totalReviews})
            </h3>

            {reviewsLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="animate-spin text-[#174C3C]" size={30} />
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
                <MessageSquare
                  size={35}
                  className="mx-auto text-gray-300"
                />

                <p className="mt-3 font-semibold text-gray-700">
                  No reviews yet
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Be the first customer to review this product!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => {
                  const reviewUser =
                    typeof review.user === "object"
                      ? review.user
                      : null;

                  const reviewUserId =
                    reviewUser?._id || reviewUser?.id || "";

                  const isOwnReview =
                    !!currentUserId &&
                    reviewUserId === currentUserId;

                  return (
                    <article
                      key={review._id}
                      className="rounded-2xl border border-gray-100 p-5 transition hover:border-green-100"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 font-bold text-[#174C3C]">
                            {reviewUser?.name?.charAt(0)?.toUpperCase() || "C"}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              {reviewUser?.name || "Customer"}
                            </p>

                            <p className="text-xs text-gray-400">
                              {new Date(review.createdAt).toLocaleDateString(
                                "en-BD",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                }
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 text-yellow-500">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={16}
                              fill={
                                star <= review.rating
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          ))}
                        </div>
                      </div>

                      <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                        {review.comment}
                      </p>

                      {isOwnReview && (
                        <div className="mt-4 flex gap-4 border-t border-gray-100 pt-3">
                          <button
                            onClick={() => handleEditReview(review)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-[#174C3C] hover:text-green-700"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            onClick={() => setReviewToDelete(review._id)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Delete Review Confirmation */}
          {reviewToDelete && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                  <Trash2 size={30} className="text-red-500" />
                </div>

                <h3 className="mt-5 text-center text-xl font-bold text-gray-900">
                  Delete Review?
                </h3>

                <p className="mt-3 text-center text-sm leading-6 text-gray-500">
                  Are you sure you want to delete this review?
                  This action cannot be undone.
                </p>

                <div className="mt-7 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setReviewToDelete(null)}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteReview(reviewToDelete)}
                    className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                  >
                    Yes, Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
