"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Category = {
  id: string;
  name: string;
};

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  servingSize: string | null;
  image: string | null;
  preparationTime: number;
  isAvailable: boolean;
  categoryId: string;
  category: Category;
};

type ProductForm = {
  name: string;
  description: string;
  price: string;
  servingSize: string;
  image: string;
  preparationTime: string;
  categoryId: string;
  isAvailable: boolean;
};

const emptyForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  servingSize: "",
  image: "",
  preparationTime: "15",
  categoryId: "",
  isAvailable: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  const [form, setForm] = useState<ProductForm>(emptyForm);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [productsResponse, categoriesResponse] =
        await Promise.all([
          fetch("/api/admin/products"),
          fetch("/api/categories"),
        ]);

      const productsData = await productsResponse.json();
      const categoriesData = await categoriesResponse.json();

      if (!productsResponse.ok || !productsData.success) {
        throw new Error(
          productsData.error || "Failed to load products"
        );
      }

      if (!categoriesResponse.ok || !categoriesData.success) {
        throw new Error(
          categoriesData.error || "Failed to load categories"
        );
      }

      setProducts(productsData.products);
      setCategories(categoriesData.categories);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load menu"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        product.description
          ?.toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        product.categoryId === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  function openAddForm() {
    setEditingProduct(null);
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);

    setForm({
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      servingSize: product.servingSize || "",
      image: product.image || "",
      preparationTime: String(product.preparationTime),
      categoryId: product.categoryId,
      isAvailable: product.isAvailable,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingProduct(null);
    setForm(emptyForm);
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!form.name.trim()) {
        throw new Error("Product name is required");
      }

      if (!form.price || Number(form.price) < 0) {
        throw new Error("Enter a valid price");
      }

      if (!form.categoryId) {
        throw new Error("Please select a category");
      }

      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        servingSize: form.servingSize,
        image: form.image,
        preparationTime: Number(form.preparationTime),
        categoryId: form.categoryId,
        isAvailable: form.isAvailable,
      };

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";

      const method = editingProduct ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to save product"
        );
      }

      setSuccess(
        editingProduct
          ? "Product updated successfully."
          : "Product added successfully."
      );

      await loadData();

      setTimeout(() => {
        setShowForm(false);
        setEditingProduct(null);
        setSuccess("");
      }, 700);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save product"
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(product: Product) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/products/${product.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isAvailable: !product.isAvailable,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to update availability"
        );
      }

      setProducts((current) =>
        current.map((item) =>
          item.id === product.id
            ? {
                ...item,
                isAvailable: !item.isAvailable,
              }
            : item
        )
      );

      setSuccess(
        `${product.name} is now ${
          !product.isAvailable ? "available" : "unavailable"
        }.`
      );

      setTimeout(() => setSuccess(""), 2000);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to update availability"
      );
    }
  }

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/products/${product.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to delete product"
        );
      }

      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );

      setSuccess("Product deleted successfully.");

      setTimeout(() => setSuccess(""), 2000);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete product"
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#FBF6EC] text-[#201A16]">

      {/* Header */}
      <header className="border-b border-[#201A16]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5">

          <div>
            <Link
              href="/admin"
              className="text-sm text-[#4A4038] hover:text-[#A6402A]"
            >
              ← Admin Dashboard
            </Link>

            <h1 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
              Menu Management
            </h1>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
  <Link
    href="/admin/categories"
    className="w-full rounded-xl bg-[#201A16] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#A6402A] sm:w-auto"
  >
    Manage Categories
  </Link>

  <button
    onClick={openAddForm}
    className="w-full rounded-xl bg-[#201A16] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A] sm:w-auto"
  >
    + Add Dish
  </button>
</div>

        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">

        {/* Notifications */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Search + filters */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#201A16]/10 bg-white p-4 sm:mb-8 sm:gap-4 md:flex-row">

          <input
            type="search"
            placeholder="Search dishes..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="w-full flex-1 rounded-xl border border-[#201A16]/10 px-4 py-3 text-sm outline-none focus:border-[#A6402A]"
          />

          <select
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value)
            }
            className="w-full rounded-xl border border-[#201A16]/10 bg-white px-4 py-3 text-sm outline-none focus:border-[#A6402A] md:w-auto"
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>

        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-80 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#201A16]/15 border-t-[#A6402A]" />

              <p className="mt-4 text-sm text-[#4A4038]">
                Loading menu...
              </p>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-[#201A16]/10 bg-white px-4 py-16 text-center sm:py-20">
            <p className="text-lg font-semibold">
              No dishes found.
            </p>

            <p className="mt-2 text-sm text-[#4A4038]">
              Try changing your search or category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="overflow-hidden rounded-2xl border border-[#201A16]/10 bg-white shadow-sm"
              >

                {/* Image */}
                <div className="relative aspect-[4/3] bg-[#F1E8DA]">

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[#4A4038]">
                      No image
                    </div>
                  )}

                  <div className="absolute right-3 top-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        product.isAvailable
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {product.isAvailable
                        ? "Available"
                        : "Unavailable"}
                    </span>
                  </div>

                </div>

                {/* Details */}
                <div className="p-4 sm:p-5">

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#A6402A]">
                        {product.category.name}
                      </p>

                      <h2 className="mt-1 truncate font-serif text-lg font-semibold sm:text-xl">
                        {product.name}
                      </h2>
                    </div>

                    <p className="flex-shrink-0 text-base font-bold sm:text-lg">
                      ₹{product.price}
                    </p>

                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#4A4038]">
                    {product.description ||
                      "No description available."}
                  </p>

                  <div className="mt-4 flex items-center justify-between text-xs text-[#4A4038]">
                    <span>
                      ⏱ {product.preparationTime} min
                    </span>

                    <span>
                      {product.isAvailable
                        ? "Orderable"
                        : "Hidden from customers"}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 grid grid-cols-3 gap-1.5 sm:gap-2">

                    <button
                      onClick={() =>
                        openEditForm(product)
                      }
                      className="rounded-xl border border-[#201A16]/10 px-2 py-2 text-xs font-semibold transition hover:border-[#A6402A]/40 hover:text-[#A6402A] sm:px-3 sm:py-2.5 sm:text-sm"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        toggleAvailability(product)
                      }
                      className="rounded-xl border border-[#201A16]/10 px-2 py-2 text-xs font-semibold transition hover:border-[#A6402A]/40 hover:text-[#A6402A] sm:px-3 sm:py-2.5 sm:text-sm"
                    >
                      {product.isAvailable
                        ? "Disable"
                        : "Enable"}
                    </button>

                    <button
                      onClick={() =>
                        deleteProduct(product)
                      }
                      className="rounded-xl border border-red-200 px-2 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 sm:px-3 sm:py-2.5 sm:text-sm"
                    >
                      Delete
                    </button>

                  </div>

                </div>
              </article>
            ))}

          </div>
        )}

      </section>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0 sm:p-4">

          <div className="flex h-full w-full flex-col overflow-y-auto bg-[#FBF6EC] shadow-2xl sm:h-auto sm:max-h-[90vh] sm:w-full sm:max-w-2xl sm:rounded-3xl">

            <div className="flex items-center justify-between border-b border-[#201A16]/10 bg-white px-4 py-4 sm:px-6 sm:py-5">

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A6402A] sm:text-xs">
                  {editingProduct
                    ? "Edit Menu Item"
                    : "New Menu Item"}
                </p>

                <h2 className="mt-1 truncate font-serif text-xl font-semibold sm:text-2xl">
                  {editingProduct
                    ? "Update dish"
                    : "Add a new dish"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="flex-shrink-0 rounded-full px-3 py-2 text-xl text-[#4A4038] hover:bg-[#FBF6EC]"
              >
                ×
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 p-4 sm:space-y-5 sm:p-6"
            >

              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Dish Name
                </label>

                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Chicken Tikka"
                  required
                  className="w-full rounded-xl border border-[#201A16]/10 bg-white px-4 py-3 outline-none focus:border-[#A6402A]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe the dish..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-[#201A16]/10 bg-white px-4 py-3 outline-none focus:border-[#A6402A]"
                />
              </div>

              {/* Price + Preparation */}
              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Price (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        price: event.target.value,
                      })
                    }
                    placeholder="249"
                    required
                    className="w-full rounded-xl border border-[#201A16]/10 bg-white px-4 py-3 outline-none focus:border-[#A6402A]"
                  />
                </div>
                <div>
  <label className="mb-2 block text-sm font-medium text-[#3B302A]">
    Serving / Quantity
  </label>
  <input
    type="text"
    value={form.servingSize}
    onChange={(event) =>
      setForm({ ...form, servingSize: event.target.value })
    }
    placeholder="Half, Full, 5 Pieces, 300 ml"
    className="w-full rounded-xl border border-[#D8CEC6] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#A6402A]"
  />
</div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Preparation Time (minutes)
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={form.preparationTime}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        preparationTime:
                          event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#201A16]/10 bg-white px-4 py-3 outline-none focus:border-[#A6402A]"
                  />
                </div>

              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Category
                </label>

                <select
                  value={form.categoryId}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      categoryId: event.target.value,
                    })
                  }
                  required
                  className="w-full rounded-xl border border-[#201A16]/10 bg-white px-4 py-3 outline-none focus:border-[#A6402A]"
                >
                  <option value="">
                    Select category
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Image */}
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Image URL
                </label>

                <input
                  type="url"
                  value={form.image}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      image: event.target.value,
                    })
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#201A16]/10 bg-white px-4 py-3 outline-none focus:border-[#A6402A]"
                />

                {form.image && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-[#201A16]/10">
                    <img
                      src={form.image}
                      alt="Preview"
                      className="h-32 w-full object-cover sm:h-40"
                    />
                  </div>
                )}
              </div>

              {/* Availability */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#201A16]/10 bg-white p-4">

                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      isAvailable:
                        event.target.checked,
                    })
                  }
                  className="h-4 w-4 flex-shrink-0 accent-[#A6402A]"
                />

                <div>
                  <p className="text-sm font-semibold">
                    Available for ordering
                  </p>

                  <p className="text-xs text-[#4A4038]">
                    Customers can see and order this dish.
                  </p>
                </div>

              </label>

              {/* Form error */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Buttons */}
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-[#201A16]/10 bg-white px-5 py-3 text-sm font-semibold transition hover:border-[#A6402A]/40 disabled:opacity-50 sm:text-base"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-[#201A16] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A] disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Add Dish"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </main>
  );
}