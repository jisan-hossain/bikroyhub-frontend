"use client";

import { useEffect, useMemo, useState } from "react";
import { Filter, PackageSearch, RotateCcw } from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { apiFetch } from "@/lib/api";
import { CONDITION_OPTIONS, cardClass, inputClass, labelClass, pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import type { Category, Listing, Pagination } from "@/lib/types";

interface Filters {
  search: string;
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  condition: string;
  location: string;
  sort: string;
  page: number;
}

const defaultFilters: Filters = {
  search: "",
  categoryId: "",
  minPrice: "",
  maxPrice: "",
  condition: "",
  location: "",
  sort: "newest",
  page: 1,
};

export default function ListingsPage() {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [ready, setReady] = useState(false);
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 12, totalResults: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters({
      search: params.get("search") || params.get("q") || "",
      categoryId: params.get("categoryId") || params.get("category") || "",
      minPrice: params.get("minPrice") || "",
      maxPrice: params.get("maxPrice") || "",
      condition: params.get("condition") || "",
      location: params.get("location") || "",
      sort: params.get("sort") || "newest",
      page: Math.max(1, Number(params.get("page")) || 1),
    });
    setReady(true);
    apiFetch<{ categories: Category[] }>("/api/categories", { auth: false })
      .then((data) => {
        const loaded = data.categories || [];
        setCategories(loaded);
        // Normalize slug URLs (e.g. ?category=electronics) to _id so the select dropdown stays synced.
        setFilters((current) => {
          if (!current.categoryId) return current;
          const bySlug = loaded.find((cat) => cat.slug === current.categoryId);
          if (!bySlug || bySlug._id === current.categoryId) return current;
          return { ...current, categoryId: bySlug._id };
        });
      })
      .catch(() => {});
  }, []);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.categoryId) params.set("categoryId", filters.categoryId);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.condition) params.set("condition", filters.condition);
    if (filters.location.trim()) params.set("location", filters.location.trim());
    if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
    if (filters.page > 1) params.set("page", String(filters.page));
    return params.toString();
  }, [filters]);

  useEffect(() => {
    if (!ready) return;
    const timeout = setTimeout(async () => {
      setLoading(true);
      setError("");
      const apiParams = new URLSearchParams(queryString);
      apiParams.set("page", String(filters.page));
      window.history.replaceState(null, "", queryString ? `/listings?${queryString}` : "/listings");
      try {
        const data = await apiFetch<{ listings: Listing[]; pagination: Pagination }>(
          `/api/listings?${apiParams.toString()}`,
          { auth: false },
        );
        setListings(data.listings || []);
        setPagination(data.pagination || { page: 1, pageSize: 12, totalResults: 0, totalPages: 0 });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load listings");
        setListings([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [ready, queryString, filters.page]);

  function update(patch: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...patch, ...(patch.page === undefined ? { page: 1 } : {}) }));
  }

  function reset() {
    setFilters(defaultFilters);
  }

  const activeFilterCount = [filters.categoryId, filters.minPrice, filters.maxPrice, filters.condition, filters.location].filter(Boolean).length;

  return (
    <div className={`${pageContainerClass} py-8`}>
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Marketplace</p>
        <h1 className="mt-1 text-3xl font-bold">Browse Listings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Search approved, active products from sellers across Bangladesh.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className={`${cardClass} h-fit ${showFilters ? "block" : "hidden lg:block"}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold"><Filter className="h-4 w-4" /> Filters</h2>
            <button type="button" onClick={reset} className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className={labelClass} htmlFor="filter-search">Search</label>
              <input id="filter-search" value={filters.search} onChange={(e) => update({ search: e.target.value })} className={inputClass} placeholder="Title or description" />
            </div>
            <div>
              <label className={labelClass} htmlFor="filter-category">Category</label>
              <select id="filter-category" value={filters.categoryId} onChange={(e) => update({ categoryId: e.target.value })} className={inputClass}>
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelClass} htmlFor="filter-min">Min Price</label>
                <input id="filter-min" type="number" min="0" value={filters.minPrice} onChange={(e) => update({ minPrice: e.target.value })} className={inputClass} placeholder="0" />
              </div>
              <div>
                <label className={labelClass} htmlFor="filter-max">Max Price</label>
                <input id="filter-max" type="number" min="0" value={filters.maxPrice} onChange={(e) => update({ maxPrice: e.target.value })} className={inputClass} placeholder="Any" />
              </div>
            </div>
            <div>
              <label className={labelClass} htmlFor="filter-condition">Condition</label>
              <select id="filter-condition" value={filters.condition} onChange={(e) => update({ condition: e.target.value })} className={inputClass}>
                <option value="">Any condition</option>
                {CONDITION_OPTIONS.map((condition) => (
                  <option key={condition} value={condition}>{condition === "like-new" ? "Like New" : condition.charAt(0).toUpperCase() + condition.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="filter-location">Location</label>
              <input id="filter-location" value={filters.location} onChange={(e) => update({ location: e.target.value })} className={inputClass} placeholder="e.g. Dhaka" />
            </div>
            <div>
              <label className={labelClass} htmlFor="filter-sort">Sort By</label>
              <select id="filter-sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value })} className={inputClass}>
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>
        </aside>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {loading ? "Searching..." : `${pagination.totalResults} listing${pagination.totalResults === 1 ? "" : "s"} found`}
            </p>
            <button type="button" onClick={() => setShowFilters((open) => !open)} className={`${secondaryButtonClass} lg:hidden`}>
              <Filter className="h-4 w-4" /> Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>
          </div>

          {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="animate-pulse overflow-hidden rounded-xl border border-border bg-card">
                  <div className="aspect-[4/3] bg-muted" />
                  <div className="space-y-2 p-4">
                    <div className="h-4 w-1/3 rounded bg-muted" />
                    <div className="h-5 w-3/4 rounded bg-muted" />
                    <div className="h-4 w-full rounded bg-muted" />
                    <div className="h-9 w-full rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className={`${cardClass} py-14 text-center`}>
              <PackageSearch className="mx-auto h-10 w-10 text-muted-foreground" />
              <h3 className="mt-3 font-semibold">No listings found</h3>
              <p className="mt-1 text-sm text-muted-foreground">Try changing your search or filters.</p>
              <button type="button" onClick={reset} className={`${primaryButtonClass} mt-4`}>Clear all filters</button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((listing) => (
                  <ListingCard key={listing._id} listing={listing} />
                ))}
              </div>
              {pagination.totalPages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  <button type="button" disabled={filters.page <= 1} onClick={() => update({ page: filters.page - 1 })} className={secondaryButtonClass}>
                    Previous
                  </button>
                  {Array.from({ length: Math.min(pagination.totalPages, 7) }).map((_, index) => {
                    const start = Math.max(1, Math.min(filters.page - 3, pagination.totalPages - 6));
                    const page = start + index;
                    if (page > pagination.totalPages) return null;
                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => update({ page })}
                        className={`h-9 w-9 rounded-lg text-sm font-semibold ${page === filters.page ? "bg-brand-600 text-white" : "border border-border hover:bg-muted"}`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button type="button" disabled={filters.page >= pagination.totalPages} onClick={() => update({ page: filters.page + 1 })} className={secondaryButtonClass}>
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
