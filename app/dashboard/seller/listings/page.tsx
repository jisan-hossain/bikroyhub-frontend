"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Eye, Pencil, PlusCircle, Trash2 } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock, PaginationBar } from "@/components/ui/DataStates";
import SafeImage from "@/components/ui/SafeImage";
import { apiFetch } from "@/lib/api";
import { badgeClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { listingStatusStyles } from "@/lib/badges";
import { formatDate, formatTaka, statusLabel } from "@/lib/utils";
import type { Listing, Pagination } from "@/lib/types";

const statuses = ["", "pending", "active", "rejected", "sold"];

export default function SellerListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
  const [status, setStatus] = useState("");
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
      const data = await apiFetch<{ listings: Listing[]; pagination: Pagination }>(`/api/listings/seller/my?${params.toString()}`);
      setListings(data.listings || []);
      setPagination(data.pagination || { page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load listings");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(listing: Listing) {
    if (!window.confirm(`Delete "${listing.title}"? This removes it from the marketplace.`)) return;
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
    <DashboardShell
      role="seller"
      title="My Listings"
      description="Create, edit and track moderation status for your products."
      actions={
        <Link href="/dashboard/seller/listings/create" className={primaryButtonClass}>
          <PlusCircle className="h-4 w-4" /> Create Listing
        </Link>
      }
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {statuses.map((item) => (
          <button
            key={item || "all"}
            type="button"
            onClick={() => {
              setStatus(item);
              setPage(1);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              status === item ? "bg-brand-600 text-white" : "border border-border bg-card hover:bg-muted"
            }`}
          >
            {item ? statusLabel(item) : "All"}
          </button>
        ))}
      </div>

      {message && <div className="mb-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</div>}
      {error && <div className="mb-4"><ErrorBlock message={error} onRetry={load} /></div>}

      {loading ? (
        <LoadingBlock label="Loading listings..." />
      ) : listings.length === 0 ? (
        <EmptyBlock
          title="No listings found"
          text={status ? "No listings match this status." : "Create your first listing to start selling on Bechedaw.com."}
          action={
            <Link href="/dashboard/seller/listings/create" className={primaryButtonClass}>
              <PlusCircle className="h-4 w-4" /> Create Listing
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {listings.map((listing) => (
              <div key={listing._id} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row">
                <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-28">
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
                  {listing.status === "rejected" && listing.rejectionReason && (
                    <p className="mt-1 text-xs text-red-600">Admin note: {listing.rejectionReason}</p>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatTaka(listing.price)} · {listing.categoryName || "Uncategorized"} · {listing.location} · Created {formatDate(listing.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-start gap-2">
                  <Link href={`/listings/${listing._id}`} className={secondaryButtonClass} title="View listing">
                    <Eye className="h-4 w-4" />
                  </Link>
                  {listing.status !== "sold" && (
                    <Link href={`/dashboard/seller/listings/${listing._id}/edit`} className={secondaryButtonClass}>
                      <Pencil className="h-4 w-4" /> Edit
                    </Link>
                  )}
                  {listing.status !== "sold" && (
                    <button type="button" onClick={() => remove(listing)} disabled={busyId === listing._id} className={`${secondaryButtonClass} text-red-600`}>
                      <Trash2 className="h-4 w-4" /> {busyId === listing._id ? "Deleting..." : "Delete"}
                    </button>
                  )}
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
