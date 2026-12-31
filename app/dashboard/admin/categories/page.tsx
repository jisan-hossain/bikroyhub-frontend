"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { formatDate } from "@/lib/utils";
import type { Category } from "@/lib/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ name: "", description: "", image: "", isActive: true });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ categories: Category[] }>("/api/categories/admin/all");
      setCategories(data.categories || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function resetForm() {
    setForm({ name: "", description: "", image: "", isActive: true });
    setEditingId(null);
  }

  function startEdit(category: Category) {
    setEditingId(category._id);
    setForm({
      name: category.name,
      description: category.description || "",
      image: category.image || "",
      isActive: category.isActive !== false,
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await apiFetch(`/api/categories/${editingId}`, { method: "PATCH", body: form });
        setMessage("Category updated.");
      } else {
        await apiFetch("/api/categories", { method: "POST", body: form });
        setMessage("Category created.");
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save category");
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: Category) {
    if (!window.confirm(`Delete category "${category.name}"? Categories in use cannot be deleted.`)) return;
    setBusyId(category._id);
    setError("");
    setMessage("");
    try {
      await apiFetch(`/api/categories/${category._id}`, { method: "DELETE" });
      setMessage("Category deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete category");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardShell role="admin" title="Manage Categories" description="Create and organize marketplace categories.">
      {message && <div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>}
      {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <form onSubmit={onSubmit} className={`${cardClass} mb-6 max-w-2xl`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">{editingId ? "Edit Category" : "Add New Category"}</h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
              <X className="h-3 w-3" /> Cancel edit
            </button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="cat-name">Name</label>
            <input id="cat-name" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="e.g. Electronics" />
          </div>
          <div>
            <label className={labelClass} htmlFor="cat-image">Image URL (optional)</label>
            <input id="cat-image" type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputClass} placeholder="https://..." />
          </div>
        </div>
        <div className="mt-4">
          <label className={labelClass} htmlFor="cat-description">Description (optional)</label>
          <textarea id="cat-description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-emerald-600" />
          Active (visible on the public site)
        </label>
        <button type="submit" disabled={saving} className={`${primaryButtonClass} mt-4`}>
          <Plus className="h-4 w-4" /> {saving ? "Saving..." : editingId ? "Update Category" : "Create Category"}
        </button>
      </form>

      {loading ? (
        <LoadingBlock />
      ) : categories.length === 0 ? (
        <EmptyBlock title="No categories yet" text="Create your first category using the form above." />
      ) : (
        <div className={`${cardClass} overflow-x-auto p-0`}>
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Listings</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category._id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium">{category.name}</p>
                    {category.description && <p className="text-xs text-muted-foreground">{category.description}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{category.slug}</td>
                  <td className="px-4 py-3">{category.listingCount || 0}</td>
                  <td className="px-4 py-3">
                    <span className={`${badgeClass} ${category.isActive ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(category.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => startEdit(category)} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs`}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button type="button" disabled={busyId === category._id} onClick={() => remove(category)} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs text-red-600`}>
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
