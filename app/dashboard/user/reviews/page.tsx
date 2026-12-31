"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { cardClass, secondaryButtonClass } from "@/lib/ui";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/lib/types";

export default function UserReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ reviews: Review[] }>("/api/reviews/my");
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reviews");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardShell role="user" title="My Reviews" description="Reviews you submitted after delivered orders.">
      {loading ? (
        <LoadingBlock />
      ) : error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : reviews.length === 0 ? (
        <EmptyBlock
          title="No reviews yet"
          text="After an order is delivered, open the order and submit a rating for the seller."
          action={
            <Link href="/dashboard/user/orders" className={secondaryButtonClass}>
              View My Orders
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{review.listing?.title || "Order item"}</p>
                  <p className="text-xs text-muted-foreground">Reviewed {formatDate(review.createdAt)}</p>
                </div>
                <span className="text-amber-500">
                  {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
