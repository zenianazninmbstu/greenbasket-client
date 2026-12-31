
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  Package,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Loader2,
  CheckCircle,
  XCircle,
  Store,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

interface StoreInfo {
  _id?: string;
  name?: string;
  email?: string;
  storeName?: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  originalPrice: number;
  image: string;
  stock: number;
  unit: string;
  isActive: boolean;
  store?: StoreInfo | string;
}

interface ProductForm {
  name: string;
  description: string;
  category: string;
  price: string;
  originalPrice: string;
  image: string;
  stock: string;
  unit: string;
}

const emptyForm: ProductForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  originalPrice: "",
  image: "",
  stock: "",
  unit: "piece",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);

  const getToken = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("greenbasket-token");
  };

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      const token = getToken();

      if (!token) {
        toast.error("Please login as an admin");
        return;
      }

      const response = await fetch(`${API_URL}/products/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load products");
      }

      setProducts(data.products || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load products"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const store =
        typeof product.store === "object"
          ? product.store?.storeName || product.store?.name || ""
          : "";

      const searchText =
        `${product.name} ${product.category} ${store}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && product.isActive) ||
        (filter === "inactive" && !product.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const activeCount = products.filter((p) => p.isActive).length;
  const inactiveCount = products.length - activeCount;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      price: String(product.price),
      originalPrice: String(product.originalPrice || 0),
      image: product.image,
      stock: String(product.stock),
      unit: product.unit,
    });
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingProduct) return;

    try {
      setSaving(true);

      const token = getToken();

      const response = await fetch(
        `${API_URL}/products/${editingProduct._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            originalPrice: Number(form.originalPrice),
            stock: Number(form.stock),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update product");
      }

      toast.success("Product updated successfully");
      setEditingProduct(null);
      await fetchProducts();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (product: Product) => {
  setProductToDelete(product);
};

const confirmDelete = async () => {
  if (!productToDelete) return;

  const deletedProduct = productToDelete;

  try {
    setDeletingId(deletedProduct._id);

    const token = getToken();

    const response = await fetch(
      `${API_URL}/products/${deletedProduct._id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to delete product");
    }

    // Immediately remove product from the list
    setProducts((prev) =>
      prev.filter((product) => product._id !== deletedProduct._id)
    );

    setProductToDelete(null);

    toast.success("Product deleted successfully!", {
      description: `${deletedProduct.name} has been removed from the list.`,
    });
  } catch (error) {
    toast.error(
      error instanceof Error ? error.message : "Delete failed"
    );
  } finally {
    setDeletingId(null);
  }
};
  const handleToggleStatus = async (product: Product) => {
    try {
      const token = getToken();

      const response = await fetch(
        `${API_URL}/products/${product._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isActive: !product.isActive,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update status");
      }

      toast.success(
        product.isActive
          ? "Product deactivated"
          : "Product activated"
      );

      await fetchProducts();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Status update failed"
      );
    }
  };

  const getStoreName = (product: Product) => {
    if (!product.store || typeof product.store === "string") {
      return "Store information unavailable";
    }

    return (
      product.store.storeName ||
      product.store.name ||
      product.store.email ||
      "Unknown Store"
    );
  };

  return (
    <main className="min-h-screen w-full bg-[#F8FAF7] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard/admin"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-700"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Manage Products
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View, update and manage all marketplace products.
            </p>
          </div>

          <button
            onClick={fetchProducts}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Products
              </p>
              <Package className="text-green-600" size={22} />
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">
              {products.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Active Products
              </p>
              <CheckCircle className="text-green-600" size={22} />
            </div>
            <p className="mt-3 text-3xl font-bold text-green-700">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Inactive Products
              </p>
              <XCircle className="text-red-500" size={22} />
            </div>
            <p className="mt-3 text-3xl font-bold text-red-600">
              {inactiveCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Stock
              </p>
              <Store className="text-blue-600" size={22} />
            </div>
            <p className="mt-3 text-3xl font-bold text-gray-900">
              {totalStock.toLocaleString("en-BD")}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Products
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredProducts.length} products found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products or stores..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 sm:w-72"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-500"
              >
                <option value="all">All Products</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-green-600" size={32} />
              <span className="ml-3 text-sm text-gray-500">
                Loading products...
              </span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Package size={42} className="mb-3 text-gray-300" />
              <h3 className="font-semibold text-gray-800">
                No products found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Store</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-12 w-12 rounded-xl border border-gray-100 object-cover"
                          />
                          <div className="max-w-52">
                            <p className="font-semibold text-gray-900">
                              {product.name}
                            </p>
                            <p className="mt-1 truncate text-xs text-gray-500">
                              {product.unit}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {getStoreName(product)}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {product.category}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          ৳{product.price}
                        </p>
                        {product.originalPrice > product.price && (
                          <p className="text-xs text-gray-400 line-through">
                            ৳{product.originalPrice}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-700">
                        {product.stock} {product.unit}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            product.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(product)}
                            title="Edit product"
                            className="rounded-lg border border-gray-200 p-2 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(product)}
                            title={
                              product.isActive
                                ? "Deactivate product"
                                : "Activate product"
                            }
                            className="rounded-lg border border-gray-200 p-2 text-green-600 transition hover:bg-green-50"
                          >
                            {product.isActive ? (
                              <XCircle size={16} />
                            ) : (
                              <CheckCircle size={16} />
                            )}
                          </button>

                          <button
                            onClick={() => handleDelete(product)}
                            disabled={
                              deletingId === product._id ||
                              !product.isActive
                            }
                            title="Delete product"
                            className="rounded-lg border border-gray-200 p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {deletingId === product._id ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {productToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <Trash2 size={26} className="text-red-600" />
            </div>

            <h2 className="text-center text-xl font-bold text-gray-900">
              Delete Product?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              Are you sure you want to deactivate{" "}
              <span className="font-semibold text-gray-800">
                {productToDelete.name}
              </span>
              ? This product will no longer appear in the active marketplace.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                disabled={deletingId === productToDelete._id}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deletingId === productToDelete._id}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deletingId === productToDelete._id
                  ? "Deleting..."
                  : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      {editingProduct && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6">
    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Edit Product
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update product information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditingProduct(null)}
          className="rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Product Name
          </label>
          <input
            required
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Category
            </label>
            <input
              required
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Unit
            </label>
            <input
              required
              value={form.unit}
              onChange={(e) =>
                setForm({ ...form, unit: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Price
            </label>
            <input
              required
              type="number"
              min="0"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Original Price
            </label>
            <input
              type="number"
              min="0"
              value={form.originalPrice}
              onChange={(e) =>
                setForm({ ...form, originalPrice: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Stock
            </label>
            <input
              required
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) =>
                setForm({ ...form, stock: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Image URL
            </label>
            <input
              required
              type="url"
              value={form.image}
              onChange={(e) =>
                setForm({ ...form, image: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setEditingProduct(null)}
            className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Updating..." : "Update Product"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}
    </main>
  );
}
