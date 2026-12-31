
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
    Store,
  PackagePlus,
  Upload,
  X,
  Link2,
  CheckCircle2,
  Tag,
  Boxes,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
    const [storeName, setStoreName] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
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
  unit: "",
});

  useEffect(() => {
    const fetchManagerProfile = async () => {
      const token = localStorage.getItem("greenbasket-token");

      if (!token) {
        toast.error("Please login first.");
        router.push("/login");
        return;
      }
      if (profileLoading || !storeName.trim()) {
  toast.error("Store information is not available. Please try again.");
  return;
}

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load store information.");
        }

        if (data.user?.role !== "store_manager") {
          throw new Error("Only store managers can add products.");
        }

        if (!data.user?.storeName?.trim()) {
          throw new Error("No store name assigned to your account.");
        }

        setStoreName(data.user.storeName);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load store information."
        );
      } finally {
        setProfileLoading(false);
      }
    };

    fetchManagerProfile();
  }, [router]);

  // Clean up temporary image preview URLs.
  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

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

  // Select or replace an image.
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

  // Open the computer file picker.
  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  // Remove the selected image.
  const removeSelectedImage = () => {
    setSelectedFile(null);
    setPreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    toast.success("Image removed. Choose another image.");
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

    const imageRequired =
      uploadMode === "file"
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
    uploadMode === "file" ? preview : formData.image.trim();

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#f5f8f5] px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        {/* Back Navigation */}
        <Link
          href="/dashboard/manager/products/my-store"
          className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-gray-600 transition hover:text-[#174c3c]"
        >
          <ArrowLeft size={18} />
          Back to My Store
        </Link>

        {/* Page Heading */}
        <div className="mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e2f2e8] text-[#174c3c] sm:h-14 sm:w-14">
            <PackagePlus size={26} />
          </div>

          <div className="min-w-0">
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl lg:text-3xl">
              Add New Product
            </h1>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Add a new grocery product to your store.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:space-y-8 sm:p-7 lg:p-9"
        >
          {/* Product Information */}
          <section>
            <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="rounded-xl bg-green-50 p-2.5 text-green-700">
                <Tag size={20} />
              </div>

              <div>
                <h2 className="text-base font-bold text-gray-900 sm:text-lg">
                  Product Information
                </h2>
                <p className="text-xs text-gray-500">
                  Enter basic details about your product.
                </p>
              </div>
            </div>

            <div className="sm:col-span-2">
  <label className="mb-2 block text-sm font-semibold text-gray-700">
    Store Name *
  </label>

  <div className="relative">
    <Store
      size={18}
      className="absolute left-4 top-1/2 -translate-y-1/2 text-green-700"
    />

    <input
      type="text"
      value={profileLoading ? "Loading store name..." : storeName}
      readOnly
      disabled={profileLoading || !storeName}
      className="w-full min-w-0 rounded-xl border border-green-200 bg-green-50 py-3 pl-11 pr-4 text-sm font-semibold text-[#174c3c] outline-none disabled:opacity-60"
    />
  </div>

  <p className="mt-2 text-xs text-gray-500">
    Your assigned store name. Only the administrator can change it.
  </p>
</div>

            <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Product Name *
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Fresh Red Apples"
                  required
                  className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your product..."
                  required
                  rows={4}
                  className="w-full min-w-0 resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Unit *
                </label>
                <input
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  placeholder="e.g. 1 kg, 500 ml, 1 piece"
                  required
                  className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>
            </div>
          </section>

          {/* Pricing and Inventory */}
          <section>
            <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
                <Boxes size={20} />
              </div>

              <div>
                <h2 className="text-base font-bold text-gray-900 sm:text-lg">
                  Pricing & Inventory
                </h2>
                <p className="text-xs text-gray-500">
                  Set your product price and available stock.
                </p>
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="min-w-0">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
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
                  className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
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
                  className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>

              <div className="min-w-0 sm:col-span-2 lg:col-span-1">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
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
                  className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>
            </div>
          </section>

          {/* Product Image */}
          <section>
            <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <ImageIcon size={20} />
              </div>

              <div>
                <h2 className="text-base font-bold text-gray-900 sm:text-lg">
                  Product Image *
                </h2>
                <p className="text-xs text-gray-500">
                  Upload a product photo or provide an image URL.
                </p>
              </div>
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              id="product-image"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Choose product image from your computer"
            />

            {/* Upload Mode Tabs */}
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1.5">
              <button
                type="button"
                onClick={() => setUploadMode("file")}
                className={`flex min-w-0 items-center justify-center gap-2 rounded-lg px-2 py-3 text-xs font-bold transition sm:text-sm ${
                  uploadMode === "file"
                    ? "bg-[#174c3c] text-white shadow-sm"
                    : "text-gray-600 hover:bg-white"
                }`}
              >
                <Upload size={17} />
                <span className="truncate">Upload Image</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setUploadMode("url");
                  setSelectedFile(null);
                  setPreview("");

                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                className={`flex min-w-0 items-center justify-center gap-2 rounded-lg px-2 py-3 text-xs font-bold transition sm:text-sm ${
                  uploadMode === "url"
                    ? "bg-[#174c3c] text-white shadow-sm"
                    : "text-gray-600 hover:bg-white"
                }`}
              >
                <Link2 size={17} />
                <span className="truncate">Image URL</span>
              </button>
            </div>

            {uploadMode === "file" ? (
              <div className="mt-4">
                {/* Image Upload Area */}
                <div className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-200 bg-gradient-to-b from-green-50/80 to-white px-4 py-8 text-center transition hover:border-green-400 sm:min-h-[220px] sm:py-10">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-[#174c3c] sm:h-16 sm:w-16">
                    <ImagePlus size={30} />
                  </div>

                  <h3 className="text-sm font-bold text-gray-800 sm:text-base">
                    Choose an image from your computer
                  </h3>

                  <p className="mt-2 max-w-xs text-xs leading-5 text-gray-500 sm:text-sm">
                    Select a clear photo of your grocery product.
                  </p>

                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#174c3c] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#10392d] sm:text-sm"
                  >
                    <Upload size={16} />
                    {selectedFile ? "Choose Another Image" : "Browse Images"}
                  </button>

                  <span className="mt-3 text-[11px] font-medium text-gray-400 sm:text-xs">
                    PNG, JPG, JPEG or WEBP · Maximum 5 MB
                  </span>
                </div>

                {/* Selected Image Details */}
                {selectedFile && (
                  <div className="mt-4 flex min-w-0 items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-3 sm:p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700">
                      <CheckCircle2 size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-green-900">
                        {selectedFile.name}
                      </p>
                      <p className="mt-1 text-xs text-green-700">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB · Image selected
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={removeSelectedImage}
                      className="shrink-0 rounded-lg p-2 text-red-600 transition hover:bg-red-100"
                      aria-label="Remove selected image"
                      title="Remove image"
                    >
                      <Trash2 size={19} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Public Image URL *
                </label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/product-image.jpg"
                  required
                  className="w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>
            )}

            {/* Image Preview */}
            {currentPreview && (
              <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-3 sm:p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">
                      Image Preview
                    </h3>
                    <p className="text-xs text-gray-500">
                      This is how your image will appear.
                    </p>
                  </div>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-bold text-green-700">
                    PREVIEW
                  </span>
                </div>

                <div className="flex flex-col items-center gap-4 rounded-xl bg-white p-3 sm:flex-row sm:items-start">
                  <img
                    src={currentPreview}
                    alt="Product preview"
                    className="h-40 w-40 max-w-full rounded-xl border border-gray-200 object-cover shadow-sm sm:h-48 sm:w-48"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <div className="flex w-full flex-col gap-2 sm:flex-1">
                    {uploadMode === "file" && (
                      <button
                        type="button"
                        onClick={openFilePicker}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm font-bold text-[#174c3c] transition hover:bg-green-100 sm:w-auto"
                      >
                        <RefreshCw size={16} />
                        Change Image
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (uploadMode === "file") {
                          removeSelectedImage();
                        } else {
                          setFormData((prev) => ({
                            ...prev,
                            image: "",
                          }));
                        }
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 sm:w-auto"
                    >
                      <Trash2 size={16} />
                      Remove Image
                    </button>

                    <p className="text-xs leading-5 text-gray-500">
                      You can change or remove this image before adding the product.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <p className="mt-3 text-xs leading-5 text-gray-500">
              {uploadMode === "file"
                ? "Your image will be uploaded securely to Cloudinary."
                : "Enter a publicly accessible image URL."}
            </p>
          </section>

          {/* Form Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/dashboard/manager/products/my-store"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-6 py-3 text-center text-sm font-bold text-gray-600 transition hover:border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading || profileLoading || !storeName}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174c3c] px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#10392d] disabled:cursor-not-allowed disabled:opacity-60"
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

        <p className="mt-5 text-center text-xs text-gray-400">
          GreenBasket Store Management
        </p>
      </div>
    </main>
  );
}
