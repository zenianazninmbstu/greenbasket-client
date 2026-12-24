
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  PackagePlus,
} from "lucide-react";
import { toast } from "sonner";

const API_URL = "http://localhost:5000/api";

const categories = [
  "Fresh Fruits",
  "Vegetables",
  "Dairy & Eggs",
  "Bakery",
  "Beverages",
  "Meat & Fish",
  "Snacks",
  "Others",
];

export default function AddProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    originalPrice: "",
    image: "",
    stock: "",
    unit: "1 piece",
  });

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login first.");
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      !formData.category ||
      !formData.price ||
      !formData.image.trim() ||
      formData.stock === ""
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const price = Number(formData.price);
    const originalPrice = formData.originalPrice
      ? Number(formData.originalPrice)
      : price;
    const stock = Number(formData.stock);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(originalPrice) ||
      !Number.isInteger(stock) ||
      price <= 0 ||
      originalPrice < price ||
      stock < 0
    ) {
      toast.error("Please enter valid price and stock information.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          description: formData.description.trim(),
          category: formData.category,
          price,
          originalPrice,
          image: formData.image.trim(),
          stock,
          unit: formData.unit,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add product.");
      }

      toast.success("Product added successfully!");

      router.push("/dashboard/manager/products/my-store");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8f5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard/manager/products/my-store"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Back to My Store
        </Link>

        <div className="mb-7">
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-700">
              <PackagePlus size={25} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Add New Product
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Add a new grocery product to your store.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
        >
          <div>
            <h2 className="mb-5 border-b border-gray-100 pb-3 text-lg font-semibold text-gray-800">
              Product Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product Name *
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Fresh Red Apples"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your product..."
                  required
                  rows={4}
                  className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-600"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Unit *
                </label>
                <input
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  placeholder="e.g. 1 kg, 500 ml, 1 piece"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-600"
                />
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-5 border-b border-gray-100 pb-3 text-lg font-semibold text-gray-800">
              Pricing & Inventory
            </h2>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Selling Price (৳) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="100"
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Original Price (৳)
                </label>
                <input
                  type="number"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleChange}
                  placeholder="120"
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Stock Quantity *
                </label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="50"
                  min="0"
                  step="1"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-600"
                />
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-5 border-b border-gray-100 pb-3 text-lg font-semibold text-gray-800">
              Product Image
            </h2>

            <div className="mb-3 flex items-center gap-2 text-sm text-gray-600">
              <ImagePlus size={19} className="text-green-700" />
              Product Image URL *
            </div>

            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/product-image.jpg"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-600"
            />

            {formData.image && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium text-gray-500">
                  Image Preview
                </p>
                <img
                  src={formData.image}
                  alt="Product preview"
                  className="h-40 w-40 rounded-xl border border-gray-200 object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            <p className="mt-2 text-xs text-gray-500">
              Enter a publicly accessible image URL.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/dashboard/manager/products/my-store"
              className="rounded-lg border border-gray-300 px-6 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#174c3c] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#10392d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Adding Product...
                </>
              ) : (
                <>
                  <PackagePlus size={18} />
                  Add Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
