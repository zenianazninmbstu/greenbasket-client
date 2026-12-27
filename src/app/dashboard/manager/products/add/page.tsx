
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  PackagePlus,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");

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

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setFormData((prev) => ({
      ...prev,
      image: "",
    }));
  };

  const removeSelectedImage = () => {
    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setSelectedFile(null);
    setPreview("");

    const input = document.getElementById(
      "product-image"
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  };

  const uploadImage = async (token: string): Promise<string> => {
    if (!selectedFile) {
      throw new Error("Please select an image.");
    }

    const imageData = new FormData();
    imageData.append("image", selectedFile);

    const response = await fetch(`${API_URL}/uploads`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: imageData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Image upload failed.");
    }

    if (!data.imageUrl) {
      throw new Error("Image URL was not returned by the server.");
    }

    return data.imageUrl;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const token = localStorage.getItem("greenbasket-token");

    if (!token) {
      toast.error("Please login first.");
      return;
    }

    const imageRequired = uploadMode === "file"
      ? !selectedFile
      : !formData.image.trim();

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      !formData.category ||
      !formData.price ||
      imageRequired ||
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
      let imageUrl = formData.image.trim();

      if (uploadMode === "file") {
        toast.info("Uploading product image...");
        imageUrl = await uploadImage(token);
      }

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
          image: imageUrl,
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

  const currentPreview =
    uploadMode === "file" ? preview : formData.image;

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
              Product Image *
            </h2>

            <div className="mb-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setUploadMode("file");
                  setFormData((prev) => ({ ...prev, image: "" }));
                }}
                className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  uploadMode === "file"
                    ? "bg-[#174c3c] text-white"
                    : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Upload size={16} className="mr-2 inline" />
                Upload from Computer
              </button>

              <button
                type="button"
                onClick={() => {
                  setUploadMode("url");
                  setSelectedFile(null);
                  setPreview("");
                }}
                className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  uploadMode === "url"
                    ? "bg-[#174c3c] text-white"
                    : "border border-gray-300 text-gray-600 hover:bg-gray-50"
                }`}
              >
                Use Image URL
              </button>
            </div>

            {uploadMode === "file" ? (
              <div>
                <label
                  htmlFor="product-image"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-green-600 hover:bg-green-50"
                >
                  <ImagePlus size={34} className="mb-3 text-green-700" />
                  <span className="text-sm font-semibold text-gray-800">
                    Choose an image from your computer
                  </span>
                  <span className="mt-2 text-xs text-gray-500">
                    PNG, JPG, JPEG or WEBP (Maximum 5 MB)
                  </span>
                  <input
                    id="product-image"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {selectedFile && (
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-green-50 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-green-800">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-green-700">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={removeSelectedImage}
                      className="ml-3 rounded-lg p-2 text-red-600 hover:bg-red-100"
                      aria-label="Remove selected image"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/product-image.jpg"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-600"
              />
            )}

            {currentPreview && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium text-gray-500">
                  Image Preview
                </p>
                <img
                  src={currentPreview}
                  alt="Product preview"
                  className="h-40 w-40 rounded-xl border border-gray-200 object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            <p className="mt-2 text-xs text-gray-500">
              {uploadMode === "file"
                ? "Your image will be uploaded securely to Cloudinary."
                : "Enter a publicly accessible image URL."}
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
                  {uploadMode === "file"
                    ? "Uploading & Adding..."
                    : "Adding Product..."}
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
