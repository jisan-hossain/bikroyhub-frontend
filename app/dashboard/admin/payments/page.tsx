"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyBlock, ErrorBlock, LoadingBlock, PaginationBar } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, inputClass, secondaryButtonClass } from "@/lib/ui";
import { paymentStatusStyles } from "@/lib/badges";
import { formatDateTime, formatTaka, statusLabel } from "@/lib/utils";
import type { Pagination, Payment } from "@/lib/types";

const statuses = ["", "pending", "paid", "failed", "refunded"];

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) params.set("status", status);
      if (appliedSearch) params.set("search", appliedSearch);
      const data = await apiFetch<{ payments: Payment[]; pagination: Pagination }>(`/api/payments?${params.toString()}`);
      setPayments(data.payments || []);
      setPagination(data.pagination || { page: 1, pageSize: 20, totalResults: 0, totalPages: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load payments");
    } finally {
      setLoading(false);
    }
  }, [page, status, appliedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardShell role="admin" title="Transactions" description="All Stripe payment records with order and buyer details.">
      <form
        onSubmit={(event) => { event.preventDefault(); setPage(1); setAppliedSearch(search.trim()); }}
        className={`${cardClass} mb-4 flex flex-col gap-3 sm:flex-row`}
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transaction, session, email or order ID" className={`${inputClass} pl-9`} />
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

      {error && <div className="mb-4"><ErrorBlock message={error} onRetry={load} /></div>}

      {loading ? (
        <LoadingBlock />
      ) : payments.length === 0 ? (
        <EmptyBlock title="No payments found" text="Payments will appear here after buyers start checkout." />
      ) : (
        <>
          <div className={`${cardClass} overflow-x-auto p-0`}>
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Order / Item</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id} className="border-b border-border/60 last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs">{payment._id.slice(-10)}</p>
                      {payment.transactionId && <p className="mt-0.5 max-w-40 truncate font-mono text-[11px] text-muted-foreground" title={payment.transactionId}>{payment.transactionId}</p>}
                    </td>
                    <td className="px-4 py-3">
                      {payment.orderId ? (
                        <Link href={`/dashboard/user/orders/${payment.orderId}`} className="font-medium hover:text-emerald-600">
                          {payment.order?.listingTitle || "View order"}
                        </Link>
                      ) : (
                        "—"
                      )}
                      <p className="text-xs text-muted-foreground">#{payment.orderId?.slice(-8).toUpperCase()}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p>{payment.buyer?.name || "—"}</p>
                      <p className="text-muted-foreground">{payment.buyer?.email || payment.customerEmail || ""}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p>{payment.seller?.businessName || payment.seller?.name || "—"}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatTaka(payment.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`${badgeClass} ${paymentStatusStyles[payment.status] || "bg-muted"}`}>{statusLabel(payment.status)}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{formatDateTime(payment.paymentDate || payment.createdAt)}</td>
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
