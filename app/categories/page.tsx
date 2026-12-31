"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FolderOpen } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cardClass, pageContainerClass } from "@/lib/ui";
import type { Category } from "@/lib/types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/api/categories", { auth: false })
      .then((data) => setCategories(data.categories || []))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load categories"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={`${pageContainerClass} py-10`}>
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Explore</p>
        <h1 className="mt-1 text-3xl font-bold">Categories</h1>
        <p className="mt-1 text-sm text-muted-foreground">Find what you need by browsing our marketplace categories.</p>
      </div>
      {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-40 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className={`${cardClass} py-14 text-center`}>
          <FolderOpen className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-3 font-semibold">No categories available yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">An admin can add categories from the admin dashboard.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category._id}
              href={`/listings?categoryId=${category._id}`}
              className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-md"
            >
              <div className="flex h-32 items-center justify-center overflow-hidden bg-emerald-50">
                {category.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={category.image} alt={category.name} className="h-full w-full object-cover transition group-hover:scale-105" />
                ) : (
                  <FolderOpen className="h-10 w-10 text-emerald-600" />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold group-hover:text-emerald-600">{category.name}</h2>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{category.listingCount || 0}</span>
                </div>
                {category.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{category.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
