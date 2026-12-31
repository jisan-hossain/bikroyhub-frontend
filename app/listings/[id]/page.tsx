"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Eye,
  Heart,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import {
  badgeClass,
  cardClass,
  inputClass,
  labelClass,
  pageContainerClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/lib/ui";
import { formatDate, formatTaka, statusLabel } from "@/lib/utils";
import type { Listing, Review } from "@/lib/types";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [shipping, setShipping] = useState({ fullName: "", phone: "", address: "", city: "", note: "" });

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    apiFetch<{ listing: Listing }>(`/api/listings/${id}`)
      .then((data) => {
        if (!active) return;
        setListing(data.listing);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Listing not found");
      })
      .finally(() => active && setLoading(false));
    apiFetch<{ reviews: Review[] }>(`/api/reviews/listing/${id}?limit=10`, { auth: false })
      .then((data) => active && setReviews(data.reviews || []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user) {
      setWishlisted(false);
      return;
    }
    setShipping((current) => ({
      ...current,
      fullName: current.fullName || user.name || "",
      phone: current.phone || user.phone || "",
      address: current.address || user.address || "",
    }));
    let active = true;
    apiFetch<{ listings: Listing[] }>("/api/wishlist")
      .then((data) => {
        if (active) setWishlisted((data.listings || []).some((item) => item._id === id));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, id]);

  async function toggleWishlist() {
    if (!user) {
      router.push(`/login?next=/listings/${id}`);
      return;
    }
    setWishlistBusy(true);
    try {
      if (wishlisted) {
        await apiFetch(`/api/wishlist/${id}`, { method: "DELETE" });
        setWishlisted(false);
      } else {
        await apiFetch(`/api/wishlist/${id}`, { method: "POST" });
        setWishlisted(true);
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not update wishlist");
    } finally {
      setWishlistBusy(false);
    }
  }

  async function startCheckout(event: React.FormEvent) {
    event.preventDefault();
    if (checkoutBusy) return;
    setCheckoutError("");
    setCheckoutBusy(true);
    try {
      const data = await apiFetch<{ url: string; alreadyPaid?: boolean }>("/api/payments/checkout", {
        method: "POST",
        body: { listingId: id, quantity: 1, shippingAddress: shipping },
        timeout: 30000,
      });
      if (!data.url) throw new Error("Checkout URL was not returned");
      window.location.assign(data.url);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Could not start checkout. Please try again.");
      setCheckoutBusy(false);
    }
  }

  if (loading) {
    return (
      <div className={`${pageContainerClass} py-10`}>
        <div className="grid animate-pulse gap-8 lg:grid-cols-2">
          <div className="aspect-square rounded-xl bg-muted" />
          <div className="space-y-4">
            <div className="h-6 w-1/3 rounded bg-muted" />
            <div className="h-10 w-3/4 rounded bg-muted" />
            <div className="h-8 w-1/4 rounded bg-muted" />
            <div className="h-24 w-full rounded bg-muted" />
            <div className="h-12 w-40 rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className={`${pageContainerClass} py-16`}>
        <div className={`${cardClass} mx-auto max-w-lg text-center`}>
          <h1 className="text-2xl font-bold">Listing unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error || "This listing could not be found."}</p>
          <Link href="/listings" className={`${primaryButtonClass} mt-5`}>Browse Listings</Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === listing.sellerId;
  const isAdmin = user?.role === "admin";
  const active = listing.status === "active";
  const averageRating = reviews.length
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    : 0;

  return (
    <div className={`${pageContainerClass} py-8`}>
      <nav className="mb-4 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-emerald-600">Home</Link> /{" "}
        <Link href="/listings" className="hover:text-emerald-600">Listings</Link> /{" "}
        {listing.categoryName && (
          <>
            <Link href={`/listings?categoryId=${listing.categoryId}`} className="hover:text-emerald-600">{listing.categoryName}</Link> /{" "}
          </>
        )}
        <span>{listing.title}</span>
      </nav>

      {!active && (
        <div className="mb-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This listing is currently <strong>{statusLabel(listing.status)}</strong> and is not available for purchase.
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-xl border border-border bg-muted">
            {listing.images?.[activeImage] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={listing.images[activeImage]} alt={listing.title} className="aspect-square w-full object-cover" />
            ) : (
              <div className="flex aspect-square items-center justify-center text-muted-foreground">No image</div>
            )}
          </div>
          {listing.images?.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {listing.images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${activeImage === index ? "border-emerald-600" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt={`${listing.title} ${index + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`${badgeClass} bg-emerald-100 text-emerald-700`}>{statusLabel(listing.condition)}</span>
            {listing.isFeatured && <span className={`${badgeClass} bg-amber-100 text-amber-800`}>Featured</span>}
            <span className="flex items-center gap-1 text-xs text-muted-foreground"><Eye className="h-3.5 w-3.5" /> {listing.views || 0} views</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">{listing.title}</h1>
          <p className="mt-3 text-3xl font-extrabold text-emerald-600">{formatTaka(listing.price)}</p>

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {listing.location}</span>
            {listing.categoryName && <span className="flex items-center gap-1"><Tag className="h-4 w-4" /> {listing.categoryName}</span>}
            <span>Posted {formatDate(listing.createdAt)}</span>
          </div>

          <div className="mt-5 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                {listing.seller?.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={listing.seller.profileImage} alt={listing.seller.name} className="h-11 w-11 rounded-full object-cover" />
                ) : (
                  <Store className="h-5 w-5" />
                )}
              </span>
              <div>
                <p className="font-semibold">{listing.seller?.businessName || listing.seller?.name || "Seller"}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Verified Bechedaw seller</p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="font-semibold">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted-foreground">{listing.description}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {active && !isOwner && !isAdmin && (
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    router.push(`/login?next=/listings/${id}`);
                    return;
                  }
                  setShowCheckout(true);
                }}
                className={`${primaryButtonClass} flex-1 py-3`}
              >
                Buy Now
              </button>
            )}
            {active && !isOwner && !isAdmin && (
              <button type="button" onClick={toggleWishlist} disabled={wishlistBusy} className={`${secondaryButtonClass} py-3`}>
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-red-500 text-red-500" : ""}`} />
                {wishlisted ? "Saved" : "Wishlist"}
              </button>
            )}
            {isOwner && (
              <Link href="/dashboard/seller/listings" className={secondaryButtonClass}>Manage in Seller Dashboard</Link>
            )}
            {isAdmin && (
              <Link href="/dashboard/admin/listings" className={secondaryButtonClass}>Manage in Admin Dashboard</Link>
            )}
          </div>
          {!user && !authLoading && active && (
            <p className="mt-2 text-xs text-muted-foreground">
              <Link href={`/login?next=/listings/${id}`} className="font-semibold text-emerald-600 hover:underline">Login</Link> as a buyer to purchase this item.
            </p>
          )}
          {user && user.role === "admin" && active && (
            <p className="mt-2 text-xs text-muted-foreground">Admin accounts cannot purchase listings.</p>
          )}
          {isOwner && active && (
            <p className="mt-2 text-xs text-muted-foreground">This is your listing, so you cannot buy it.</p>
          )}

          {showCheckout && user && (
            <form onSubmit={startCheckout} className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-emerald-700" />
                <h2 className="font-semibold">Shipping Details</h2>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="ship-name">Full Name</label>
                  <input id="ship-name" required value={shipping.fullName} onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass} htmlFor="ship-phone">Phone</label>
                  <input id="ship-phone" required value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} className={inputClass} />
                </div>
              </div>
              <div className="mt-3">
                <label className={labelClass} htmlFor="ship-address">Full Address</label>
                <textarea id="ship-address" required minLength={5} rows={2} value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} className={inputClass} />
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="ship-city">City / District</label>
                  <input id="ship-city" required value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass} htmlFor="ship-note">Note (optional)</label>
                  <input id="ship-note" value={shipping.note} onChange={(e) => setShipping({ ...shipping, note: e.target.value })} className={inputClass} />
                </div>
              </div>
              {checkoutError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{checkoutError}</p>}
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="submit" disabled={checkoutBusy} className={primaryButtonClass}>
                  {checkoutBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {checkoutBusy ? "Creating secure checkout..." : `Pay ${formatTaka(listing.price)} with Stripe`}
                </button>
                <button type="button" disabled={checkoutBusy} onClick={() => setShowCheckout(false)} className={secondaryButtonClass}>
                  Cancel
                </button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                You will be redirected to Stripe&apos;s secure checkout page. Price and order amount are verified on the server.
              </p>
            </form>
          )}
        </div>
      </div>

      <section className="mt-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Reviews</h2>
          {reviews.length > 0 && (
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {averageRating} / 5 ({reviews.length} review{reviews.length > 1 ? "s" : ""})
            </span>
          )}
        </div>
        {reviews.length === 0 ? (
          <div className={`${cardClass} text-sm text-muted-foreground`}>No reviews for this listing yet. Reviews are added by buyers after a delivered order.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <div key={review._id} className={cardClass}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{review.reviewer?.name || "Buyer"}</p>
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className={`h-3.5 w-3.5 ${index < review.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
                    ))}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{review.comment}</p>
                <p className="mt-2 text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
