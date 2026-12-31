"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock, PaginationBar } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, inputClass, secondaryButtonClass } from "@/lib/ui";
import { orderStatusStyles, paymentStatusStyles } from "@/lib/badges";
import { formatDate, formatTaka, statusLabel } from "@/lib/utils";
import type { Order, Pagination } from "@/lib/types";

const statuses = ["", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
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
      if (appliedSearch) params.set("search", appliedSearch);
      const data = await apiFetch<{ orders: Order[]; pagination: Pagination }>(`/api/orders/admin?${params.toString()}`);
      setOrders(data.orders || []);
      setPagination(data.pagination || { page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load orders");
    } finally {
      setLoading(false);
    }
  }, [page, status, appliedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  async function refund(order: Order) {
    if (!window.confirm(`Refund ${formatTaka(order.amount)} for order #${order._id.slice(-8).toUpperCase()} via Stripe? This cannot be undone.`)) return;
    setBusyId(order._id);
    setError("");
    setMessage("");
    try {
      await apiFetch(`/api/orders/${order._id}/refund`, { method: "PATCH" });
      setMessage("Refund processed through Stripe.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refund failed");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardShell role="admin" title="Manage Orders" description="View all orders, payments and process refunds.">
      <form
        onSubmit={(event) => { event.preventDefault(); setPage(1); setAppliedSearch(search.trim()); }}
        className={`${cardClass} mb-4 flex flex-col gap-3 sm:flex-row`}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search buyer/seller name, email, listing or order ID" className={`${inputClass} pl-9`} />
        </div>
        <button type="submit" className={secondaryButtonClass}>Search</button>
      </form>

      <div className="mb-4 flex flex-wrap gap-2">
        {statuses.map((item) => (
          <button
            key={item || "all"}
            type="button"
            onClick={() => { setStatus(item); setPage(1); }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${status === item ? "bg-emerald-600 text-white" : "border border-border bg-card hover:bg-muted"}`}
          >
            {item ? statusLabel(item) : "All"}
          </button>
        ))}
      </div>

      {message && <div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>}
      {error && <div className="mb-4"><ErrorBlock message={error} onRetry={load} /></div>}

      {loading ? (
        <LoadingBlock />
      ) : orders.length === 0 ? (
        <EmptyBlock title="No orders found" text="No orders match these filters." />
      ) : (
        <>
          <div className={`${cardClass} overflow-x-auto p-0`}>
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Buyer / Seller</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-b border-border/60 last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/user/orders/${order._id}`} className="font-medium hover:text-emerald-600">
                        {order.listing?.title || "Listing"}
                      </Link>
                      <p className="text-xs text-muted-foreground">#{order._id.slice(-8).toUpperCase()}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p><span className="text-muted-foreground">Buyer:</span> {order.buyer?.name || "N/A"}</p>
                      <p className="mt-0.5"><span className="text-muted-foreground">Seller:</span> {order.seller?.businessName || order.seller?.name || "N/A"}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatTaka(order.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`${badgeClass} ${paymentStatusStyles[order.paymentStatus] || "bg-muted"}`}>{statusLabel(order.paymentStatus)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`${badgeClass} ${orderStatusStyles[order.status] || "bg-muted"}`}>{statusLabel(order.status)}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link href={`/dashboard/user/orders/${order._id}`} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs`}>Details</Link>
                        {order.paymentStatus === "paid" && !["refunded", "cancelled"].includes(order.status) && (
                          <button type="button" disabled={busyId === order._id} onClick={() => refund(order)} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs text-red-600`}>
                            <RotateCcw className="h-3.5 w-3.5" /> Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
        </>
      )}
    </DashboardShell>
  );
}
