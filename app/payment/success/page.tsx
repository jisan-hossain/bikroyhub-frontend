"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { badgeClass, cardClass, pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { formatTaka, statusLabel } from "@/lib/utils";
import type { Order, Payment } from "@/lib/types";

type VerifyState = "loading" | "verifying" | "success" | "pending" | "error";

interface VerifyResponse {
  success: boolean;
  message?: string;
  alreadyVerified?: boolean;
  order: Order;
  payment: Payment;
}

export default function PaymentSuccessPage() {
  const [sessionId, setSessionId] = useState("");
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<VerifyState>("loading");
  const [message, setMessage] = useState("");
  const [data, setData] = useState<VerifyResponse | null>(null);
  const startedRef = useRef(false);

  const verify = useCallback(async (id: string) => {
    if (!id) return;
    setState("verifying");
    setMessage("");
    try {
      const result = await apiFetch<VerifyResponse>("/api/payments/checkout-verify", {
        method: "POST",
        body: { sessionId: id },
        timeout: 30000,
      });
      setData(result);
      setState("success");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setState("error");
        setMessage("Please login with the account used for payment, then retry verification.");
      } else if (error instanceof ApiError && error.status === 403) {
        setState("error");
        setMessage(error.message || "This payment does not belong to your account.");
      } else if (error instanceof ApiError && (error.status === 400 || error.status === 404 || error.status === 409)) {
        setState("pending");
        setMessage(error.message || "Payment is not verified yet.");
      } else if (error instanceof ApiError && error.status === 0) {
        setState("pending");
        setMessage("We could not reach the server. Your payment may still have completed. Please retry.");
      } else {
        setState("error");
        setMessage(error instanceof Error ? error.message : "Payment verification failed.");
      }
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("session_id") || "";
    setSessionId(id);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!sessionId) {
      setState("error");
      setMessage("Missing checkout session ID. Open your orders to check payment status.");
      return;
    }
    // Guard against React StrictMode double effects in development.
    if (startedRef.current) return;
    startedRef.current = true;
    verify(sessionId);
  }, [ready, sessionId, verify]);

  return (
    <div className={`${pageContainerClass} py-14`}>
      <div className={`${cardClass} mx-auto max-w-2xl`}>
        {(state === "loading" || state === "verifying") && (
          <div className="py-8 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-emerald-600" />
            <h1 className="mt-4 text-2xl font-bold">Verifying your payment...</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We are checking the payment securely with Stripe. Please keep this page open.
            </p>
          </div>
        )}

        {state === "success" && data && (
          <div>
            <div className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </span>
              <h1 className="mt-4 text-2xl font-bold">Payment Verified</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {data.alreadyVerified
                  ? "This payment was already verified earlier. Your order is up to date."
                  : "Your payment is confirmed and the seller has been notified."}
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{data.order.listing?.title || "Order item"}</p>
                <span className={`${badgeClass} bg-emerald-100 text-emerald-700`}>{statusLabel(data.order.status)}</span>
              </div>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-muted-foreground">Order ID</dt>
                  <dd className="font-mono text-xs">#{data.order._id.slice(-8).toUpperCase()}</dd>
                </div>
                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-muted-foreground">Amount paid</dt>
                  <dd className="font-semibold text-emerald-700">{formatTaka(data.order.amount)}</dd>
                </div>
                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-muted-foreground">Payment status</dt>
                  <dd className="capitalize">{data.payment?.status || "paid"}</dd>
                </div>
                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-muted-foreground">Seller</dt>
                  <dd>{data.order.seller?.businessName || data.order.seller?.name || "Seller"}</dd>
                </div>
              </dl>
              {data.payment?.transactionId && (
                <p className="mt-3 break-all border-t border-border pt-2 text-xs text-muted-foreground">
                  Transaction reference: <span className="font-mono">{data.payment.transactionId}</span>
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={`/dashboard/user/orders/${data.order._id}`} className={primaryButtonClass}>
                View Order
              </Link>
              <Link href="/dashboard/user/orders" className={secondaryButtonClass}>
                My Orders
              </Link>
              <Link href="/listings" className={secondaryButtonClass}>
                Continue Shopping
              </Link>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified on our server directly with Stripe.
            </p>
          </div>
        )}

        {(state === "pending" || state === "error") && (
          <div className="text-center">
            <span
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                state === "pending" ? "bg-amber-100 text-amber-600" : "bg-red-100 text-red-600"
              }`}
            >
              {state === "pending" ? <Clock className="h-9 w-9" /> : <AlertCircle className="h-9 w-9" />}
            </span>
            <h1 className="mt-4 text-2xl font-bold">
              {state === "pending" ? "Payment not verified yet" : "Verification could not be completed"}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {message || "We could not verify this payment yet. If money was deducted, it may take a moment to confirm."}
            </p>
            {sessionId && (
              <p className="mt-2 break-all text-xs text-muted-foreground">
                Session: <span className="font-mono">{sessionId}</span>
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => verify(sessionId)} className={primaryButtonClass}>
                <RefreshCw className="h-4 w-4" /> Retry Verification
              </button>
              <Link href="/dashboard/user/orders" className={secondaryButtonClass}>
                Check My Orders
              </Link>
              <Link href="/contact" className={secondaryButtonClass}>
                Contact Support
              </Link>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              You will never be asked to pay again for the same order. If your payment succeeded, retrying verification will
              activate the order automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
