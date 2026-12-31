"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { DollarSign, Package, ShoppingBag, Users, Wallet } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard from "@/components/dashboard/StatCard";
import { ErrorBlock, LoadingBlock } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { cardClass } from "@/lib/ui";
import { formatTaka } from "@/lib/utils";

interface AdminDashboard {
  stats: {
    totalUsers: number;
    totalSellers: number;
    approvedSellers: number;
    pendingSellerApplications: number;
    totalListings: number;
    totalOrders: number;
    totalRevenue: number;
    paidTransactions: number;
  };
  listingStatus: Array<{ status: string; count: number }>;
  monthlyOrders: Array<{ month: string; count: number; amount: number }>;
  monthlyListings: Array<{ month: string; count: number }>;
  monthlyRevenue: Array<{ month: string; revenue: number; count: number }>;
  popularCategories: Array<{ categoryId: string; name: string; count: number }>;
  sellerApprovalTrends: Array<{ month: string; approved: number; rejected: number; pending: number }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await apiFetch<AdminDashboard>("/api/dashboard/admin"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load analytics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const maxRevenue = data?.monthlyRevenue.reduce((max, row) => Math.max(max, row.revenue), 0) || 1;
  const maxCategory = data?.popularCategories.reduce((max, row) => Math.max(max, row.count), 0) || 1;

  return (
    <DashboardShell role="admin" title="Admin Overview" description="Platform analytics and moderation overview.">
      {loading ? (
        <LoadingBlock label="Loading analytics..." />
      ) : error || !data ? (
        <ErrorBlock message={error || "Could not load analytics"} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Users" value={data.stats.totalUsers} icon={Users} hint={`${data.stats.totalSellers} sellers (${data.stats.approvedSellers} approved)`} />
            <StatCard label="Total Listings" value={data.stats.totalListings} icon={Package} hint="Excludes deleted listings" />
            <StatCard label="Total Orders" value={data.stats.totalOrders} icon={ShoppingBag} hint={`${data.stats.paidTransactions} paid transaction(s)`} />
            <StatCard label="Verified Revenue" value={formatTaka(data.stats.totalRevenue)} icon={DollarSign} hint="Paid payments only" />
          </div>

          {data.stats.pendingSellerApplications > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <span>
                <strong>{data.stats.pendingSellerApplications}</strong> seller application(s) are waiting for review.
              </span>
              <Link href="/dashboard/admin/sellers" className="font-semibold text-emerald-700 hover:underline">Review sellers</Link>
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-2">
            <div className={cardClass}>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-semibold"><Wallet className="h-4 w-4" /> Monthly Revenue</h2>
                <span className="text-xs text-muted-foreground">Paid payments</span>
              </div>
              {data.monthlyRevenue.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">No paid payments yet.</p>
              ) : (
                <div className="mt-6 flex h-48 items-end gap-3">
                  {data.monthlyRevenue.slice(-8).map((row) => (
                    <div key={row.month} className="flex flex-1 flex-col items-center gap-1">
                      <span className="text-[10px] font-medium text-muted-foreground">{formatTaka(row.revenue)}</span>
                      <div
                        className="w-full rounded-t-md bg-emerald-500"
                        style={{ height: `${Math.max(6, (row.revenue / maxRevenue) * 130)}px` }}
                        title={`${row.month}: ${formatTaka(row.revenue)} (${row.count} payments)`}
                      />
                      <span className="text-[10px] text-muted-foreground">{row.month}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={cardClass}>
              <h2 className="font-semibold">Orders by Month</h2>
              {data.monthlyOrders.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">No orders yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                      <tr><th className="py-2">Month</th><th className="py-2">Orders</th><th className="py-2">Order Value</th></tr>
                    </thead>
                    <tbody>
                      {data.monthlyOrders.slice(-8).map((row) => (
                        <tr key={row.month} className="border-b border-border/60 last:border-0">
                          <td className="py-2">{row.month}</td>
                          <td className="py-2">{row.count}</td>
                          <td className="py-2">{formatTaka(row.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className={cardClass}>
              <h2 className="font-semibold">Listing Status</h2>
              <div className="mt-4 space-y-2 text-sm">
                {data.listingStatus.length === 0 ? (
                  <p className="text-muted-foreground">No listings yet.</p>
                ) : (
                  data.listingStatus.map((row) => (
                    <div key={row.status} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                      <span className="capitalize text-muted-foreground">{row.status}</span>
                      <span className="font-semibold">{row.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className={cardClass}>
              <h2 className="font-semibold">Popular Categories</h2>
              <div className="mt-4 space-y-3 text-sm">
                {data.popularCategories.length === 0 ? (
                  <p className="text-muted-foreground">No active listings yet.</p>
                ) : (
                  data.popularCategories.map((row) => (
                    <div key={row.categoryId || row.name}>
                      <div className="mb-1 flex justify-between">
                        <span className="text-muted-foreground">{row.name}</span>
                        <span className="font-semibold">{row.count}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div className="h-full bg-emerald-500" style={{ width: `${(row.count / maxCategory) * 100}%` }} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className={cardClass}>
              <h2 className="font-semibold">Seller Approval Trends</h2>
              <div className="mt-4 space-y-2 text-sm">
                {data.sellerApprovalTrends.length === 0 ? (
                  <p className="text-muted-foreground">No seller applications yet.</p>
                ) : (
                  data.sellerApprovalTrends.slice(-6).map((row) => (
                    <div key={row.month} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-xs">
                      <span className="font-medium">{row.month}</span>
                      <span className="text-emerald-700">{row.approved} approved</span>
                      <span className="text-amber-700">{row.pending} pending</span>
                      <span className="text-red-700">{row.rejected} rejected</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/dashboard/admin/sellers", label: "Review Seller Applications" },
              { href: "/dashboard/admin/listings", label: "Moderate Listings" },
              { href: "/dashboard/admin/orders", label: "Manage Orders" },
              { href: "/dashboard/admin/payments", label: "View Transactions" },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="rounded-xl border border-border bg-card px-4 py-4 text-sm font-semibold shadow-sm transition hover:border-emerald-500 hover:text-emerald-700">
                {item.label} →
              </Link>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
