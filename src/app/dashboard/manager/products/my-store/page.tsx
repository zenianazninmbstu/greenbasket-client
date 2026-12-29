
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Package,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://greenbasket-server-henna.vercel.app/api";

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
}

export default function MyStorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const getToken = () => localStorage.getItem("greenbasket-token");

  const fetchProducts = async () => {
    const token = getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/products/my-store`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load products.");
      }

      setProducts(data.products || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);
const deleteProduct = async () => {
  if (!deletingProduct) return;

  const token = getToken();

  try {
    setDeleting(true);

    const response = await fetch(
      `${API_URL}/products/${deletingProduct._id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to delete product.");
    }

    toast.success("Product deleted successfully!", {
      description: `${deletingProduct.name} has been removed from your store.`,
    });

    setDeletingProduct(null);
    await fetchProducts();
  } catch (error) {
    toast.error(
      error instanceof Error ? error.message : "Delete failed."
    );
  } finally {
    setDeleting(false);
  }
};

  const updateProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingProduct) return;

    const token = getToken();

    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/products/${editingProduct._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editingProduct.name,
            description: editingProduct.description,
            category: editingProduct.category,
            price: editingProduct.price,
            originalPrice: editingProduct.originalPrice,
            image: editingProduct.image,
            stock: editingProduct.stock,
            unit: editingProduct.unit,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update product.");
      }

      toast.success("Product updated successfully.");
      setEditingProduct(null);
      await fetchProducts();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#F8FAF7] px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/manager"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-green-700"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
              Store Management
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              My Store Products
            </h1>
            <p className="mt-2 text-gray-500">
              Manage products belonging to your store.
            </p>
          </div>

          <div className="flex gap-3">
  <button
    onClick={fetchProducts}
    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700"
  >
    <RefreshCw size={16} /> Refresh
  </button>

  <Link
    href="/dashboard/manager/products/add"
    className="rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
  >
    + Add Product
  </Link>
</div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm text-gray-500">Total Active Products</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {products.length}
            </h2>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-green-600"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-gray-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
            <Package className="mx-auto mb-4 text-gray-300" size={45} />
            <h2 className="text-xl font-bold text-gray-800">
              No products found
            </h2>
            <p className="mt-2 text-gray-500">
              Add products or try another search.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <div
                key={product._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="h-48 bg-gray-100">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <Package size={40} />
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      {product.category}
                    </span>

                    <span
                      className={`text-xs font-semibold ${
                        product.stock > 0
                          ? "text-green-700"
                          : "text-red-600"
                      }`}
                    >
                      {product.stock > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900">
                    {product.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                    {product.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xl font-bold text-green-700">
                        ৳{product.price}
                      </p>
                      <p className="text-xs text-gray-500">
                        Stock: {product.stock} {product.unit}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingProduct({ ...product })}
                        title="Edit Product"
                        className="rounded-lg bg-blue-50 p-3 text-blue-600 hover:bg-blue-100"
                      >
                        <Pencil size={17} />
                      </button>

                     <button
  onClick={() => setDeletingProduct(product)}
  title="Delete Product"
  className="rounded-lg bg-red-50 p-3 text-red-600 transition hover:bg-red-100"
>
  <Trash2 size={17} />
</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Edit Product
              </h2>

              <button
                onClick={() => setEditingProduct(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={updateProduct} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Product Name
                </label>
                <input
                  required
                  value={editingProduct.name}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={editingProduct.description}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Price
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={editingProduct.price}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Original Price
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editingProduct.originalPrice}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        originalPrice: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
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
                    value={editingProduct.stock}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        stock: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Unit
                  </label>
                  <input
                    required
                    value={editingProduct.unit}
                    onChange={(event) =>
                      setEditingProduct({
                        ...editingProduct,
                        unit: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Image URL
                </label>
                <input
                  required
                  type="url"
                  value={editingProduct.image}
                  onChange={(event) =>
                    setEditingProduct({
                      ...editingProduct,
                      image: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    
    {deletingProduct && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <Trash2 size={28} className="text-red-600" />
      </div>

      <h2 className="text-center text-xl font-bold text-gray-900">
        Delete Product?
      </h2>

      <p className="mt-3 text-center text-sm leading-6 text-gray-500">
        Are you sure you want to delete{" "}
        <span className="font-semibold text-gray-800">
          {deletingProduct.name}
        </span>
        ? This product will be removed from your store.
      </p>

      <div className="mt-7 flex gap-3">
        <button
          type="button"
          disabled={deleting}
          onClick={() => setDeletingProduct(null)}
          className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={deleting}
          onClick={deleteProduct}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          {deleting ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              Deleting...
            </>
          ) : (
            <>
              <Trash2 size={16} />
              Delete Product
            </>
          )}
        </button>
      </div>
    </div>
  </div>
)}
    </main>
  );
}
