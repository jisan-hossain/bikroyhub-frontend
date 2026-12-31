"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { cardClass, pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { formatTaka } from "@/lib/utils";
import type { Order, Payment } from "@/lib/types";

type CancelState = "loading" | "submitting" | "cancelled" | "paid" | "error";

interface CancelResponse {
  success: boolean;
  cancelled?: boolean;
  alreadyPaid?: boolean;
  order: Order | null;
  payment: Payment | null;
}

export default function PaymentCancelPage() {
  const [params, setParams] = useState({ orderId: "", sessionId: "" });
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<CancelState>("loading");
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const startedRef = useRef(false);

  const cancel = useCallback(async (orderId: string, sessionId: string) => {
    setState("submitting");
    setMessage("");
    try {
      const result = await apiFetch<CancelResponse>("/api/payments/checkout-cancel", {
        method: "POST",
        body: { orderId: orderId || undefined, sessionId: sessionId || undefined },
      });
      setOrder(result.order);
      if (result.alreadyPaid) {
        setState("paid");
      } else {
        setState("cancelled");
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setState("cancelled");
        setMessage("Checkout was cancelled. No payment was taken.");
      } else if (error instanceof ApiError && error.status === 401) {
        setState("error");
        setMessage("Login to confirm cancellation and release the listing reservation.");
      } else {
        setState("error");
        setMessage(error instanceof Error ? error.message : "Could not confirm cancellation.");
      }
    }
  }, []);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const next = { orderId: search.get("orderId") || "", sessionId: search.get("session_id") || "" };
    setParams(next);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!params.orderId && !params.sessionId) {
      setState("cancelled");
      setMessage("Checkout was cancelled. No payment was taken.");
      return;
    }
    if (startedRef.current) return;
    startedRef.current = true;
    cancel(params.orderId, params.sessionId);
  }, [ready, params, cancel]);

  return (
    <div className={`${pageContainerClass} py-14`}>
      <div className={`${cardClass} mx-auto max-w-xl text-center`}>
        {(state === "loading" || state === "submitting") && (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-emerald-600" />
            <h1 className="mt-4 text-2xl font-bold">Updating your checkout...</h1>
            <p className="mt-2 text-sm text-muted-foreground">Checking whether the payment was completed.</p>
          </>
        )}

        {state === "cancelled" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-amber-500" />
            <h1 className="mt-4 text-2xl font-bold">Checkout Cancelled</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {message || "Your payment was not completed and no money was taken. The listing has been released so you can try again."}
            </p>
            {order && (
              <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-sm">
                {order.listing?.title || "Order item"} · {formatTaka(order.amount)}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {order?.listingId && (
                <Link href={`/listings/${order.listingId}`} className={primaryButtonClass}>
                  Return to Listing
                </Link>
              )}
              <Link href="/listings" className={secondaryButtonClass}>
                Browse Listings
              </Link>
              <Link href="/dashboard/user/orders" className={secondaryButtonClass}>
                My Orders
              </Link>
            </div>
          </>
        )}

        {state === "paid" && (
          <>
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h1 className="mt-4 text-2xl font-bold">Payment Already Completed</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This order was already paid, so it was not cancelled. Your order is confirmed and can be viewed in your dashboard.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {order && (
                <Link href={`/dashboard/user/orders/${order._id}`} className={primaryButtonClass}>
                  View Order
                </Link>
              )}
              <Link href="/listings" className={secondaryButtonClass}>
                Continue Shopping
              </Link>
            </div>
          </>
        )}

        {state === "error" && (
          <>
            <AlertCircle className="mx-auto h-14 w-14 text-red-500" />
            <h1 className="mt-4 text-2xl font-bold">Cancellation Not Confirmed</h1>
            <p className="mt-2 text-sm text-muted-foreground">{message || "We could not confirm your cancellation."}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => cancel(params.orderId, params.sessionId)} className={primaryButtonClass}>
                <RefreshCw className="h-4 w-4" /> Retry
              </button>
              <Link href="/dashboard/user/orders" className={secondaryButtonClass}>
                My Orders
              </Link>
              <Link href="/contact" className={secondaryButtonClass}>
                Contact Support
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
