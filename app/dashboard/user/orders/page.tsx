"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock, PaginationBar } from "@/components/ui/DataStates";
import SafeImage from "@/components/ui/SafeImage";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, secondaryButtonClass } from "@/lib/ui";
import { orderStatusStyles, paymentStatusStyles } from "@/lib/badges";
import { formatDate, formatTaka, statusLabel } from "@/lib/utils";
import type { Order, Pagination } from "@/lib/types";

const statuses = ["", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) params.set("status", status);
      const data = await apiFetch<{ orders: Order[]; pagination: Pagination }>(`/api/orders/my?${params.toString()}`);
      setOrders(data.orders || []);
      setPagination(data.pagination || { page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load orders");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardShell role="user" title="My Orders" description="All products you have purchased.">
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

      {loading ? (
        <LoadingBlock label="Loading orders..." />
      ) : error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : orders.length === 0 ? (
        <EmptyBlock
          title="No orders found"
          text={status ? "No orders match this status filter." : "You have not placed any orders yet."}
          action={
            <Link href="/listings" className={secondaryButtonClass}>
              Browse Listings
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className={`${cardClass} flex flex-col gap-4 sm:flex-row sm:items-center`}>
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <SafeImage
                  src={order.listing?.image}
                  alt={order.listing?.title || "Order item"}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{order.listing?.title || "Listing"}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Order #{order._id.slice(-8).toUpperCase()} · {formatDate(order.createdAt)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className={`${badgeClass} ${orderStatusStyles[order.status] || "bg-muted"}`}>{statusLabel(order.status)}</span>
                  <span className={`${badgeClass} ${paymentStatusStyles[order.paymentStatus] || "bg-muted"}`}>
                    Payment: {statusLabel(order.paymentStatus)}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <p className="text-lg font-bold text-brand-600">{formatTaka(order.amount)}</p>
                <Link href={`/dashboard/user/orders/${order._id}`} className={secondaryButtonClass}>
                  View Details
                </Link>
              </div>
            </div>
          ))}
          <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
        </div>
      )}
    </DashboardShell>
  );
}
