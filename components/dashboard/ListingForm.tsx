"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Save, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { CONDITION_OPTIONS, cardClass, inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import type { Category, Listing } from "@/lib/types";

export default function ListingForm({ listingId }: { listingId?: string }) {
  const router = useRouter();
  const editing = Boolean(listingId);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    categoryId: "",
    condition: "used",
    location: "",
  });
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadNote, setUploadNote] = useState("");

  useEffect(() => {
    let active = true;
    const requests: Promise<void>[] = [
      apiFetch<{ categories: Category[] }>("/api/categories", { auth: false }).then((data) => {
        if (active) setCategories(data.categories || []);
      }),
    ];
    if (listingId) {
      requests.push(
        apiFetch<{ listing: Listing }>(`/api/listings/${listingId}`).then((data) => {
          if (!active) return;
          const listing = data.listing;
          setForm({
            title: listing.title || "",
            description: listing.description || "",
            price: String(listing.price ?? ""),
            categoryId: listing.categoryId || "",
            condition: listing.condition || "used",
            location: listing.location || "",
          });
          setImages(listing.images || []);
        }),
      );
    }
    Promise.all(requests)
      .catch((err) => active && setError(err instanceof Error ? err.message : "Could not load form data"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [listingId]);

  function addImageUrl() {
    const value = imageUrl.trim();
    if (!value) return;
    if (!/^https?:\/\//i.test(value)) {
      setError("Image URL must start with http:// or https://");
      return;
    }
    if (images.length >= 8) {
      setError("A maximum of 8 images is allowed");
      return;
    }
    setImages((current) => [...new Set([...current, value])]);
    setImageUrl("");
    setError("");
  }

  async function onFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setError("Image must be smaller than 6MB");
      return;
    }
    setUploading(true);
    setError("");
    setUploadNote("");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read the image file"));
        reader.readAsDataURL(file);
      });
      const data = await apiFetch<{ url: string }>("/api/uploads", {
        method: "POST",
        body: { image: dataUrl },
        timeout: 30000,
      });
      if (data.url) setImages((current) => [...new Set([...current, data.url])].slice(0, 8));
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} You can still paste an image URL below.`
          : "Image upload failed. Paste an image URL instead.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (images.length === 0) {
      setError("Add at least one product image (upload or URL)");
      return;
    }
    setSaving(true);
    try {
      const body = {
        ...form,
        price: Number(form.price),
        images,
      };
      if (editing) {
        await apiFetch(`/api/listings/${listingId}`, { method: "PATCH", body });
      } else {
        await apiFetch("/api/listings", { method: "POST", body });
      }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save listing");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className={`${cardClass} text-sm text-muted-foreground`}>Loading...</div>;
  }

  return (
    <form onSubmit={onSubmit} className={`${cardClass} max-w-3xl space-y-5`}>
      {editing && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Saving changes resubmits this listing for admin review, so it will be hidden from buyers until approved again.
        </p>
      )}
      {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <div>
        <label className={labelClass} htmlFor="listing-title">Title</label>
        <input id="listing-title" required minLength={3} maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="e.g. Samsung Galaxy A54 5G (Used)" />
      </div>

      <div>
        <label className={labelClass} htmlFor="listing-description">Description</label>
        <textarea id="listing-description" required minLength={10} maxLength={5000} rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} placeholder="Describe the product condition, age, accessories included and reason for selling." />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="listing-price">Price (BDT)</label>
          <input id="listing-price" type="number" required min="1" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} placeholder="e.g. 18500" />
        </div>
        <div>
          <label className={labelClass} htmlFor="listing-category">Category</label>
          <select id="listing-category" required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className={inputClass}>
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>{category.name}</option>
            ))}
          </select>
          {categories.length === 0 && <p className="mt-1 text-xs text-amber-700">No active categories yet. Ask an admin to create one.</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="listing-condition">Condition</label>
          <select id="listing-condition" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className={inputClass}>
            {CONDITION_OPTIONS.map((condition) => (
              <option key={condition} value={condition}>{condition === "like-new" ? "Like New" : condition.charAt(0).toUpperCase() + condition.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="listing-location">Location</label>
          <input id="listing-location" required minLength={2} maxLength={100} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} placeholder="e.g. Dhanmondi, Dhaka" />
        </div>
      </div>

      <div>
        <span className={labelClass}>Product Images (1–8)</span>
        {images.length > 0 && (
          <div className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {images.map((image, index) => (
              <div key={image} className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt={`Product image ${index + 1}`} className="h-full w-full object-cover" />
                {index === 0 && <span className="absolute left-1 top-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">Cover</span>}
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => setImages((current) => current.filter((item) => item !== image))}
                  className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={inputClass} placeholder="Paste image URL (https://...)" aria-label="Image URL" />
          <button type="button" onClick={addImageUrl} className={`${secondaryButtonClass} shrink-0`}>Add URL</button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <label className={`${secondaryButtonClass} cursor-pointer`}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            {uploading ? "Uploading..." : "Upload image file"}
            <input type="file" accept="image/*" onChange={onFileSelected} disabled={uploading} className="hidden" />
          </label>
          <span className="text-xs text-muted-foreground">Uploads use ImgBB when configured; image URLs always work.</span>
        </div>
        {uploadNote && <p className="mt-1 text-xs text-emerald-700">{uploadNote}</p>}
        {images.length > 0 && (
          <button type="button" onClick={() => setImages([])} className="mt-2 inline-flex items-center gap-1 text-xs text-red-600 hover:underline">
            <Trash2 className="h-3 w-3" /> Remove all images
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
        <button type="submit" disabled={saving || uploading} className={primaryButtonClass}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Submitting..." : editing ? "Save & Resubmit for Review" : "Submit Listing for Review"}
        </button>
        <button type="button" onClick={() => router.push("/dashboard/seller/listings")} className={secondaryButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  );
}
