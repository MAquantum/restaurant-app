"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Category = {
  id: string;
  name: string;
  image: string | null;
  isActive: boolean;
  _count: {
    products: number;
  };
};

type CategoryForm = {
  name: string;
  image: string;
  isActive: boolean;
};

const emptyForm: CategoryForm = {
  name: "",
  image: "",
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [form, setForm] =
    useState<CategoryForm>(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadCategories() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/admin/categories"
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to load categories"
        );
      }

      setCategories(data.categories);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load categories"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function openAddForm() {
    setEditingCategory(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(category: Category) {
    setEditingCategory(category);

    setForm({
      name: category.name,
      image: category.image || "",
      isActive: category.isActive,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingCategory(null);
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
        throw new Error("Category name is required");
      }

      const url = editingCategory
        ? `/api/admin/categories/${editingCategory.id}`
        : "/api/admin/categories";

      const method = editingCategory
        ? "PATCH"
        : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          image: form.image,
          isActive: form.isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to save category"
        );
      }

      setSuccess(
        editingCategory
          ? "Category updated successfully."
          : "Category created successfully."
      );

      await loadCategories();

      setTimeout(() => {
        setShowForm(false);
        setEditingCategory(null);
        setSuccess("");
      }, 700);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save category"
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleCategory(category: Category) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/categories/${category.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isActive: !category.isActive,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to update category"
        );
      }

      setCategories((current) =>
        current.map((item) =>
          item.id === category.id
            ? {
                ...item,
                isActive: !item.isActive,
              }
            : item
        )
      );

      setSuccess(
        `${category.name} is now ${
          !category.isActive ? "active" : "inactive"
        }.`
      );

      setTimeout(() => setSuccess(""), 2000);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to update category"
      );
    }
  }

  async function deleteCategory(category: Category) {
    if (category._count.products > 0) {
      setError(
        `"${category.name}" contains ${category._count.products} product${
          category._count.products === 1 ? "" : "s"
        }. Move those products before deleting this category.`
      );

      return;
    }

    const confirmed = window.confirm(
      `Delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/admin/categories/${category.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to delete category"
        );
      }

      setCategories((current) =>
        current.filter(
          (item) => item.id !== category.id
        )
      );

      setSuccess(
        "Category deleted successfully."
      );

      setTimeout(() => setSuccess(""), 2000);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete category"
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
              Category Management
            </h1>
          </div>

          <button
            onClick={openAddForm}
            className="w-full rounded-xl bg-[#201A16] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A6402A] sm:w-auto"
          >
            + Add Category
          </button>

        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">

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

        {loading ? (
          <div className="flex min-h-80 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#201A16]/15 border-t-[#A6402A]" />

              <p className="mt-4 text-sm text-[#4A4038]">
                Loading categories...
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

            {categories.map((category) => (
              <article
                key={category.id}
                className="overflow-hidden rounded-2xl border border-[#201A16]/10 bg-white shadow-sm"
              >

                {/* Image */}
                <div className="relative aspect-[4/3] bg-[#F1E8DA]">

                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[#4A4038]">
                      No category image
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      category.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {category.isActive
                      ? "Active"
                      : "Inactive"}
                  </span>

                </div>

                {/* Details */}
                <div className="p-4 sm:p-5">

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">
                      <h2 className="truncate font-serif text-lg font-semibold sm:text-xl">
                        {category.name}
                      </h2>

                      <p className="mt-1 text-sm text-[#4A4038]">
                        {category._count.products}{" "}
                        {category._count.products === 1
                          ? "dish"
                          : "dishes"}
                      </p>
                    </div>

                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-1.5 sm:gap-2">

                    <button
                      onClick={() =>
                        openEditForm(category)
                      }
                      className="rounded-xl border border-[#201A16]/10 px-2 py-2 text-xs font-semibold transition hover:border-[#A6402A]/40 hover:text-[#A6402A] sm:px-3 sm:py-2.5 sm:text-sm"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        toggleCategory(category)
                      }
                      className="rounded-xl border border-[#201A16]/10 px-2 py-2 text-xs font-semibold transition hover:border-[#A6402A]/40 hover:text-[#A6402A] sm:px-3 sm:py-2.5 sm:text-sm"
                    >
                      {category.isActive
                        ? "Disable"
                        : "Enable"}
                    </button>

                    <button
                      onClick={() =>
                        deleteCategory(category)
                      }
                      disabled={
                        category._count.products > 0
                      }
                      className="rounded-xl border border-red-200 px-2 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3 sm:py-2.5 sm:text-sm"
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

          <div className="flex h-full w-full flex-col overflow-y-auto bg-[#FBF6EC] shadow-2xl sm:h-auto sm:max-h-[90vh] sm:w-full sm:max-w-lg sm:rounded-3xl">

            <div className="flex items-center justify-between border-b border-[#201A16]/10 bg-white px-4 py-4 sm:px-6 sm:py-5">

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A6402A] sm:text-xs">
                  {editingCategory
                    ? "Edit Category"
                    : "New Category"}
                </p>

                <h2 className="mt-1 truncate font-serif text-xl font-semibold sm:text-2xl">
                  {editingCategory
                    ? "Update category"
                    : "Add a category"}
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

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Category Name
                </label>

                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Pizza"
                  required
                  className="w-full rounded-xl border border-[#201A16]/10 bg-white px-4 py-3 outline-none focus:border-[#A6402A]"
                />
              </div>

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
                      alt="Category preview"
                      className="h-32 w-full object-cover sm:h-40"
                    />
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#201A16]/10 bg-white p-4">

                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      isActive: event.target.checked,
                    })
                  }
                  className="h-4 w-4 flex-shrink-0 accent-[#A6402A]"
                />

                <div>
                  <p className="text-sm font-semibold">
                    Active category
                  </p>

                  <p className="text-xs text-[#4A4038]">
                    Active categories can be shown to customers.
                  </p>
                </div>

              </label>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-[#201A16]/10 bg-white px-5 py-3 text-sm font-semibold hover:border-[#A6402A]/40 disabled:opacity-50 sm:text-base"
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
                    : editingCategory
                      ? "Save Changes"
                      : "Add Category"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </main>
  );
}