"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Check, Eye, Search, Star, Trash2, X } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock, PaginationBar } from "@/components/ui/DataStates";
import SafeImage from "@/components/ui/SafeImage";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { listingStatusStyles } from "@/lib/badges";
import { formatDate, formatTaka, statusLabel } from "@/lib/utils";
import type { Listing, Pagination } from "@/lib/types";

const statuses = ["", "pending", "active", "rejected", "sold"];

export default function AdminListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) params.set("status", status);
      if (appliedSearch) params.set("search", appliedSearch);
      const data = await apiFetch<{ listings: Listing[]; pagination: Pagination }>(`/api/listings/admin/all?${params.toString()}`);
      setListings(data.listings || []);
      setPagination(data.pagination || { page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load listings");
    } finally {
      setLoading(false);
    }
  }, [page, status, appliedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  async function setListingStatus(listing: Listing, nextStatus: "active" | "rejected" | "pending") {
    let rejectionReason = "";
    if (nextStatus === "rejected") {
      const reason = window.prompt("Reason for rejection (shown to seller):", listing.rejectionReason || "");
      if (reason === null) return;
      rejectionReason = reason;
    } else if (!window.confirm(`Mark "${listing.title}" as ${nextStatus}?`)) {
      return;
    }
    setBusyId(listing._id);
    setError("");
    setMessage("");
    try {
      await apiFetch(`/api/listings/${listing._id}/status`, { method: "PATCH", body: { status: nextStatus, rejectionReason } });
      setMessage(`Listing marked as ${nextStatus}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update listing");
    } finally {
      setBusyId("");
    }
  }

  async function toggleFeature(listing: Listing) {
    setBusyId(listing._id);
    setError("");
    setMessage("");
    try {
      await apiFetch(`/api/listings/${listing._id}/feature`, { method: "PATCH", body: { isFeatured: !listing.isFeatured } });
      setMessage(listing.isFeatured ? "Listing unfeatured." : "Listing featured.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update feature");
    } finally {
      setBusyId("");
    }
  }

  async function remove(listing: Listing) {
    if (!window.confirm(`Delete "${listing.title}"? This soft-deletes the listing.`)) return;
    setBusyId(listing._id);
    setError("");
    setMessage("");
    try {
      await apiFetch(`/api/listings/${listing._id}`, { method: "DELETE" });
      setMessage("Listing deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete listing");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardShell role="admin" title="Manage Listings" description="Approve, reject, feature or remove marketplace listings.">
      <form
        onSubmit={(event) => { event.preventDefault(); setPage(1); setAppliedSearch(search.trim()); }}
        className={`${cardClass} mb-4 flex flex-col gap-3 sm:flex-row`}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, description or location" className={`${inputClass} pl-9`} />
        </div>
        <button type="submit" className={secondaryButtonClass}>Search</button>
      </form>

      <div className="mb-4 flex flex-wrap gap-2">
        {statuses.map((item) => (
          <button
            key={item || "all"}
            type="button"
            onClick={() => { setStatus(item); setPage(1); }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${status === item ? "bg-brand-600 text-white" : "border border-border bg-card hover:bg-muted"}`}
          >
            {item ? statusLabel(item) : "All"}
          </button>
        ))}
      </div>

      {message && <div className="mb-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</div>}
      {error && <div className="mb-4"><ErrorBlock message={error} onRetry={load} /></div>}

      {loading ? (
        <LoadingBlock />
      ) : listings.length === 0 ? (
        <EmptyBlock title="No listings found" text={status === "pending" ? "There are no listings waiting for review." : "No listings match these filters."} />
      ) : (
        <>
          <div className="space-y-4">
            {listings.map((listing) => (
              <div key={listing._id} className={`${cardClass} flex flex-col gap-4 lg:flex-row`}>
                <div className="h-28 w-full shrink-0 overflow-hidden rounded-lg bg-muted lg:w-32">
                  <SafeImage
                    src={listing.images?.[0]}
                    alt={listing.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/listings/${listing._id}`} className="font-semibold hover:text-brand-600">{listing.title}</Link>
                    <span className={`${badgeClass} ${listingStatusStyles[listing.status] || "bg-muted"}`}>{statusLabel(listing.status)}</span>
                    {listing.isFeatured && <span className={`${badgeClass} bg-gold-100 text-gold-800`}>Featured</span>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{listing.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatTaka(listing.price)} · {listing.categoryName || "Uncategorized"} · {listing.location} · Seller: {listing.seller?.businessName || listing.seller?.name || "Unknown"} · {formatDate(listing.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-start gap-2 lg:max-w-60 lg:justify-end">
                  <Link href={`/listings/${listing._id}`} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs`} title="View listing">
                    <Eye className="h-3.5 w-3.5" />
                  </Link>
                  {listing.status !== "sold" && listing.status !== "active" && (
                    <button type="button" disabled={busyId === listing._id} onClick={() => setListingStatus(listing, "active")} className={`${primaryButtonClass} px-2.5 py-1.5 text-xs`}>
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}
                  {listing.status !== "sold" && listing.status !== "rejected" && (
                    <button type="button" disabled={busyId === listing._id} onClick={() => setListingStatus(listing, "rejected")} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs text-red-600`}>
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  )}
                  {listing.status === "active" && (
                    <button type="button" disabled={busyId === listing._id} onClick={() => toggleFeature(listing)} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs ${listing.isFeatured ? "text-gold-700" : ""}`}>
                      <Star className={`h-3.5 w-3.5 ${listing.isFeatured ? "fill-gold-400 text-gold-500" : ""}`} /> {listing.isFeatured ? "Unfeature" : "Feature"}
                    </button>
                  )}
                  <button type="button" disabled={busyId === listing._id} onClick={() => remove(listing)} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs text-red-600`}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
        </>
      )}
    </DashboardShell>
  );
}
