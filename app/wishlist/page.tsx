"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Heart } from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { pageContainerClass, primaryButtonClass } from "@/lib/ui";
import type { Listing } from "@/lib/types";

export default function WishlistPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ listings: Listing[] }>("/api/wishlist");
      setListings(data.listings || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load wishlist");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className={`${pageContainerClass} py-8`}>
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Saved items</p>
        <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold">
          <Heart className="h-7 w-7 text-red-500" /> My Wishlist
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Listings you saved to buy later.</p>
      </div>
      {loading ? (
        <LoadingBlock label="Loading wishlist..." />
      ) : error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : listings.length === 0 ? (
        <EmptyBlock
          title="Your wishlist is empty"
          text="Browse listings and tap the wishlist button to save products you like."
          action={
            <Link href="/listings" className={primaryButtonClass}>
              Browse Listings
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing._id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
