"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, RefreshCw, Star, Truck, XCircle } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, inputClass, labelClass, pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { orderStatusStyles, paymentStatusStyles } from "@/lib/badges";
import { formatDateTime, formatTaka, statusLabel } from "@/lib/utils";
import type { Order, Payment } from "@/lib/types";

interface OrderDetailResponse {
  success: boolean;
  order: Order;
  payment: Payment | null;
  review: { _id: string; rating: number; comment: string; createdAt?: string } | null;
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  const { user } = useAuth();
  const [data, setData] = useState<OrderDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      setData(await apiFetch<OrderDetailResponse>(`/api/orders/${id}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load order");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(status: string) {
    setBusy(true);
    setActionError("");
    setMessage("");
    try {
      await apiFetch(`/api/orders/${id}/status`, { method: "PATCH", body: { status } });
      setMessage(`Order marked as ${status}.`);
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not update order");
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setActionError("");
    setMessage("");
    try {
      await apiFetch("/api/reviews", { method: "POST", body: { orderId: id, rating, comment } });
      setMessage("Thank you! Your review was submitted.");
      setComment("");
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not submit review");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className={`${pageContainerClass} py-10 text-center text-sm text-muted-foreground`}>
        Loading order...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`${pageContainerClass} py-10`}>
        <div className={`${cardClass} mx-auto max-w-lg text-center`}>
          <p className="text-sm text-red-700">{error || "Order not found"}</p>
          <Link href="/dashboard/user/orders" className={`${secondaryButtonClass} mt-4`}>
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const { order, payment, review } = data;
  const isBuyer = user?.id === order.buyerId;
  const isSeller = user?.id === order.sellerId;
  const isAdmin = user?.role === "admin";
  const address = order.shippingAddress;

  return (
    <div className={`${pageContainerClass} py-8`}>
      <div className="mx-auto max-w-4xl">
        <Link
          href={isSeller && !isBuyer ? "/dashboard/seller/sales" : isAdmin && !isBuyer ? "/dashboard/admin/orders" : "/dashboard/user/orders"}
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-emerald-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to orders
        </Link>

        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`${badgeClass} ${orderStatusStyles[order.status] || "bg-muted"}`}>{statusLabel(order.status)}</span>
            <span className={`${badgeClass} ${paymentStatusStyles[order.paymentStatus] || "bg-muted"}`}>
              Payment: {statusLabel(order.paymentStatus)}
            </span>
          </div>
        </div>

        {message && <div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>}
        {actionError && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</div>}

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <div className={cardClass}>
              <h2 className="mb-3 font-semibold">Product</h2>
              <div className="flex gap-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {order.listing?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={order.listing.image} alt={order.listing.title || "Product"} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div>
                  <p className="font-semibold">{order.listing?.title || "Listing"}</p>
                  {order.listing?.condition && <p className="mt-1 text-xs text-muted-foreground">Condition: {statusLabel(order.listing.condition)}</p>}
                  {order.listing?.location && <p className="text-xs text-muted-foreground">Location: {order.listing.location}</p>}
                  <Link href={`/listings/${order.listingId}`} className="mt-2 inline-block text-xs font-semibold text-emerald-600 hover:underline">
                    View listing page
                  </Link>
                </div>
              </div>
            </div>

            {address && (
              <div className={cardClass}>
                <h2 className="mb-2 font-semibold">Shipping Address</h2>
                {typeof address === "string" ? (
                  <p className="text-sm text-muted-foreground">{address}</p>
                ) : (
                  <div className="space-y-0.5 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">{address.fullName}</p>
                    <p>{address.phone}</p>
                    <p>{address.address}</p>
                    <p>{address.city}</p>
                    {address.note && <p>Note: {address.note}</p>}
                  </div>
                )}
              </div>
            )}

            {order.listing && (
              <div className={cardClass}>
                <h2 className="mb-3 font-semibold">Order Timeline</h2>
                <ol className="space-y-3 text-sm">
                  <li className="flex items-center gap-2 text-emerald-700"><CheckCircle2 className="h-4 w-4" /> Order created</li>
                  <li className={`flex items-center gap-2 ${order.paymentStatus === "paid" ? "text-emerald-700" : "text-muted-foreground"}`}>
                    <CheckCircle2 className="h-4 w-4" /> Payment verified
                  </li>
                  <li className={`flex items-center gap-2 ${["shipped", "delivered"].includes(order.status) ? "text-emerald-700" : "text-muted-foreground"}`}>
                    <Truck className="h-4 w-4" /> Shipped by seller
                  </li>
                  <li className={`flex items-center gap-2 ${order.status === "delivered" ? "text-emerald-700" : "text-muted-foreground"}`}>
                    <CheckCircle2 className="h-4 w-4" /> Delivered to buyer
                  </li>
                </ol>
              </div>
            )}

            {isBuyer && order.status === "delivered" && (
              <div className={cardClass}>
                <h2 className="mb-3 font-semibold">Your Review</h2>
                {review ? (
                  <div>
                    <p className="text-amber-500">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{review.comment}</p>
                  </div>
                ) : (
                  <form onSubmit={submitReview}>
                    <label className={labelClass} htmlFor="rating">Rating</label>
                    <select id="rating" value={rating} onChange={(e) => setRating(Number(e.target.value))} className={inputClass}>
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>{value} Star{value > 1 ? "s" : ""}</option>
                      ))}
                    </select>
                    <label className={`${labelClass} mt-3`} htmlFor="comment">Comment</label>
                    <textarea id="comment" required minLength={2} maxLength={1000} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className={inputClass} placeholder="Share your experience with the product and seller" />
                    <button type="submit" disabled={busy} className={`${primaryButtonClass} mt-3`}>
                      <Star className="h-4 w-4" /> {busy ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div className={cardClass}>
              <h2 className="mb-3 font-semibold">Summary</h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Item price</dt><dd>{formatTaka(order.amount)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Currency</dt><dd className="uppercase">{order.currency || "bdt"}</dd></div>
                <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold">
                  <dt>Total</dt><dd className="text-emerald-600">{formatTaka(order.amount)}</dd>
                </div>
              </dl>
              {payment && (
                <div className="mt-4 space-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
                  <p>Method: {statusLabel(payment.method || "stripe")}</p>
                  <p>Payment status: {statusLabel(payment.status)}</p>
                  {payment.transactionId && <p className="break-all">Transaction: {payment.transactionId}</p>}
                  {payment.paymentDate && <p>Paid at: {formatDateTime(payment.paymentDate)}</p>}
                </div>
              )}
            </div>

            <div className={cardClass}>
              <h2 className="mb-2 font-semibold">{isSeller ? "Buyer" : "Seller"}</h2>
              {isSeller ? (
                <div className="text-sm">
                  <p className="font-medium">{order.buyer?.name || "Buyer"}</p>
                  <p className="text-muted-foreground">{order.buyer?.email}</p>
                  {order.buyer?.phone && <p className="text-muted-foreground">{order.buyer.phone}</p>}
                </div>
              ) : (
                <div className="text-sm">
                  <p className="font-medium">{order.seller?.businessName || order.seller?.name || "Seller"}</p>
                  <p className="text-muted-foreground">{order.seller?.email}</p>
                </div>
              )}
            </div>

            <div className={`${cardClass} space-y-2`}>
              <h2 className="mb-2 font-semibold">Actions</h2>
              {isSeller && order.status === "confirmed" && order.paymentStatus === "paid" && (
                <button type="button" disabled={busy} onClick={() => updateStatus("shipped")} className={`${primaryButtonClass} w-full`}>
                  <Truck className="h-4 w-4" /> Mark as Shipped
                </button>
              )}
              {isBuyer && order.status === "shipped" && (
                <button type="button" disabled={busy} onClick={() => updateStatus("delivered")} className={`${primaryButtonClass} w-full`}>
                  <CheckCircle2 className="h-4 w-4" /> Mark as Delivered
                </button>
              )}
              {order.status === "pending" && order.paymentStatus === "unpaid" && (
                <button type="button" disabled={busy} onClick={() => updateStatus("cancelled")} className={`${secondaryButtonClass} w-full text-red-600`}>
                  <XCircle className="h-4 w-4" /> Cancel Order
                </button>
              )}
              {order.status === "pending" && order.paymentStatus === "unpaid" && (
                <p className="text-xs text-muted-foreground">
                  If you completed payment, open the payment success link or wait a moment and refresh this page.
                </p>
              )}
              <button type="button" onClick={load} disabled={loading} className={`${secondaryButtonClass} w-full`}>
                <RefreshCw className="h-4 w-4" /> Refresh Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
