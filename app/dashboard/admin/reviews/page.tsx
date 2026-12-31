"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock, PaginationBar } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { cardClass, secondaryButtonClass } from "@/lib/ui";
import { formatDateTime } from "@/lib/utils";
import type { Pagination, Review } from "@/lib/types";

interface AdminReview extends Review {
  reviewer?: { id: string; name: string; email?: string; profileImage?: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ reviews: AdminReview[]; pagination: Pagination }>(`/api/reviews?page=${page}&limit=20`);
      setReviews(data.reviews || []);
      setPagination(data.pagination || { page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reviews");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  async function remove(review: AdminReview) {
    if (!window.confirm("Delete this review permanently?")) return;
    setBusyId(review._id);
    setError("");
    setMessage("");
    try {
      await apiFetch(`/api/reviews/${review._id}`, { method: "DELETE" });
      setMessage("Review removed.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete review");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardShell role="admin" title="Manage Reviews" description="Moderate buyer reviews across the marketplace.">
      {message && <div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>}
      {error && <div className="mb-4"><ErrorBlock message={error} onRetry={load} /></div>}
      {loading ? (
        <LoadingBlock />
      ) : reviews.length === 0 ? (
        <EmptyBlock title="No reviews yet" text="Buyer reviews will appear here after delivered orders." />
      ) : (
        <>
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className={cardClass}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{review.listing?.title || "Order item"}</p>
                    <p className="text-xs text-muted-foreground">
                      By {review.reviewer?.name || "Buyer"} {review.reviewer?.email ? `(${review.reviewer.email})` : ""} · {formatDateTime(review.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-amber-500">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                    <button type="button" disabled={busyId === review._id} onClick={() => remove(review)} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs text-red-600`}>
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{review.comment}</p>
                <Link href={`/dashboard/user/orders/${review.orderId}`} className="mt-2 inline-block text-xs font-semibold text-emerald-600 hover:underline">
                  View related order
                </Link>
              </div>
            ))}
          </div>
          <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
        </>
      )}
    </DashboardShell>
  );
}
