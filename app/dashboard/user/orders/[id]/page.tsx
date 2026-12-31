"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Download, RefreshCw, Star, Truck, XCircle } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import SafeImage from "@/components/ui/SafeImage";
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

  async function checkPaymentStatus() {
    setBusy(true);
    setActionError("");
    setMessage("");
    try {
      const result = await apiFetch<{ warning?: string; payment?: Payment | null }>(`/api/payments/status/${id}`);
      if (result.payment?.status === "paid") {
        setMessage("Payment verified and order confirmed!");
      } else if (result.payment?.status === "failed") {
        setMessage("Checkout session expired or was cancelled.");
      } else {
        setMessage(result.warning || "Payment is still pending verification.");
      }
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not check payment status");
    } finally {
      setBusy(false);
    }
  }

  function downloadReceipt() {
    if (!data) return;
    const { order: currentOrder, payment: currentPayment } = data;
    const safe = (value: unknown) =>
      String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Receipt ${safe(currentOrder._id)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:24px;color:#111;border:1px solid #e5e7eb;border-radius:12px}h1{margin:0 0 4px;color:#2549d8}table{width:100%;border-collapse:collapse;margin-top:20px}td{padding:8px 0;border-bottom:1px solid #f1f5f9}.label{color:#64748b}.total{font-weight:700;font-size:18px}</style></head>
<body><h1>Bechedaw.com</h1><p style="color:#64748b;margin-top:0">Payment Receipt</p>
<table>
<tr><td class="label">Order ID</td><td style="text-align:right">${safe(currentOrder._id)}</td></tr>
<tr><td class="label">Item</td><td style="text-align:right">${safe(currentOrder.listing?.title || "Listing")}</td></tr>
<tr><td class="label">Seller</td><td style="text-align:right">${safe(currentOrder.seller?.businessName || currentOrder.seller?.name || "Seller")}</td></tr>
<tr><td class="label">Order Status</td><td style="text-align:right">${safe(statusLabel(currentOrder.status))}</td></tr>
<tr><td class="label">Payment Status</td><td style="text-align:right">${safe(statusLabel(currentOrder.paymentStatus))}</td></tr>
<tr><td class="label">Transaction Ref</td><td style="text-align:right">${safe(currentPayment?.transactionId || "—")}</td></tr>
<tr><td class="label">Paid At</td><td style="text-align:right">${safe(formatDateTime(currentPayment?.paymentDate || currentOrder.createdAt))}</td></tr>
<tr><td class="total">Total Paid</td><td class="total" style="text-align:right">${safe(formatTaka(currentOrder.amount))} (${safe((currentOrder.currency || "bdt").toUpperCase())})</td></tr>
</table></body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bechedaw-receipt-${currentOrder._id.slice(-8)}.html`;
    link.click();
    URL.revokeObjectURL(url);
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
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-brand-600"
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

        {message && <div className="mb-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{message}</div>}
        {actionError && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</div>}

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <div className={cardClass}>
              <h2 className="mb-3 font-semibold">Product</h2>
              <div className="flex gap-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <SafeImage
                    src={order.listing?.image}
                    alt={order.listing?.title || "Product"}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-semibold">{order.listing?.title || "Listing"}</p>
                  {order.listing?.condition && <p className="mt-1 text-xs text-muted-foreground">Condition: {statusLabel(order.listing.condition)}</p>}
                  {order.listing?.location && <p className="text-xs text-muted-foreground">Location: {order.listing.location}</p>}
                  <Link href={`/listings/${order.listingId}`} className="mt-2 inline-block text-xs font-semibold text-brand-600 hover:underline">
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
                  <li className="flex items-center gap-2 text-brand-700"><CheckCircle2 className="h-4 w-4" /> Order created</li>
                  <li className={`flex items-center gap-2 ${order.paymentStatus === "paid" ? "text-brand-700" : "text-muted-foreground"}`}>
                    <CheckCircle2 className="h-4 w-4" /> Payment verified
                  </li>
                  <li className={`flex items-center gap-2 ${["shipped", "delivered"].includes(order.status) ? "text-brand-700" : "text-muted-foreground"}`}>
                    <Truck className="h-4 w-4" /> Shipped by seller
                  </li>
                  <li className={`flex items-center gap-2 ${order.status === "delivered" ? "text-brand-700" : "text-muted-foreground"}`}>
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
                    <p className="text-gold-700">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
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
                  <dt>Total</dt><dd className="text-brand-600">{formatTaka(order.amount)}</dd>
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
                <button type="button" disabled={busy} onClick={checkPaymentStatus} className={`${primaryButtonClass} w-full`}>
                  <RefreshCw className="h-4 w-4" /> Check Payment Status
                </button>
              )}
              {order.status === "pending" && order.paymentStatus === "unpaid" && (
                <button type="button" disabled={busy} onClick={() => updateStatus("cancelled")} className={`${secondaryButtonClass} w-full text-red-600`}>
                  <XCircle className="h-4 w-4" /> Cancel Order
                </button>
              )}
              {order.status === "pending" && order.paymentStatus === "unpaid" && (
                <p className="text-xs text-muted-foreground">
                  If you completed payment, click Check Payment Status or open the payment success link to verify with Stripe.
                </p>
              )}
              {(order.paymentStatus === "paid" || order.paymentStatus === "refunded") && (
                <button type="button" onClick={downloadReceipt} className={`${secondaryButtonClass} w-full`}>
                  <Download className="h-4 w-4" /> Download Receipt
                </button>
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
