"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Clock, DollarSign, Package, PlusCircle, ShoppingBag, Truck } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard from "@/components/dashboard/StatCard";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass, secondaryButtonClass } from "@/lib/ui";
import { orderStatusStyles } from "@/lib/badges";
import { formatDate, formatTaka, statusLabel } from "@/lib/utils";
import type { Order } from "@/lib/types";

interface SellerDashboard {
  stats: {
    totalListings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    rejectedListings: number;
    totalSales: number;
    revenue: number;
    pendingShipments: number;
  };
  monthlySales: Array<{ month: string; revenue: number; count: number }>;
  recentOrders: Order[];
}

export default function SellerDashboardPage() {
  const [data, setData] = useState<SellerDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await apiFetch<SellerDashboard>("/api/dashboard/seller"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const maxRevenue = data?.monthlySales.reduce((max, row) => Math.max(max, row.revenue), 0) || 1;

  return (
    <DashboardShell
      role="seller"
      title="Seller Dashboard"
      description="Manage listings, sales and shipments."
      actions={
        <Link href="/dashboard/seller/listings/create" className={secondaryButtonClass}>
          <PlusCircle className="h-4 w-4" /> Create Listing
        </Link>
      }
    >
      {loading ? (
        <LoadingBlock />
      ) : error || !data ? (
        <ErrorBlock message={error || "Could not load dashboard"} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Revenue" value={formatTaka(data.stats.revenue)} icon={DollarSign} hint={`${data.stats.totalSales} paid sale(s)`} />
            <StatCard label="Active Listings" value={data.stats.activeListings} icon={Package} hint={`${data.stats.totalListings} listing(s) total`} />
            <StatCard label="Pending Review" value={data.stats.pendingListings} icon={Clock} hint={`${data.stats.rejectedListings} rejected`} />
            <StatCard label="To Ship" value={data.stats.pendingShipments} icon={Truck} hint="Paid orders awaiting shipment" />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className={cardClass}>
              <h2 className="font-semibold">Monthly Sales</h2>
              {data.monthlySales.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">No paid sales yet. Your monthly revenue chart will appear here.</p>
              ) : (
                <div className="mt-5 flex h-44 items-end gap-3">
                  {data.monthlySales.slice(-8).map((row) => (
                    <div key={row.month} className="flex flex-1 flex-col items-center gap-1">
                      <span className="text-[10px] font-medium text-muted-foreground">{formatTaka(row.revenue)}</span>
                      <div
                        className="w-full rounded-t-md bg-emerald-500"
                        style={{ height: `${Math.max(6, (row.revenue / maxRevenue) * 120)}px` }}
                        title={`${row.month}: ${formatTaka(row.revenue)} (${row.count} orders)`}
                      />
                      <span className="text-[10px] text-muted-foreground">{row.month}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={cardClass}>
              <h2 className="font-semibold">Listing Breakdown</h2>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  ["Active", data.stats.activeListings, "bg-emerald-500"],
                  ["Pending review", data.stats.pendingListings, "bg-amber-500"],
                  ["Sold", data.stats.soldListings, "bg-slate-500"],
                  ["Rejected", data.stats.rejectedListings, "bg-red-500"],
                ].map(([label, value, color]) => (
                  <div key={String(label)}>
                    <div className="mb-1 flex justify-between">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="font-semibold">{value}</dd>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full ${color}`}
                        style={{ width: `${data.stats.totalListings ? (Number(value) / data.stats.totalListings) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className={cardClass}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Recent Orders</h2>
              <Link href="/dashboard/seller/sales" className="text-sm font-semibold text-emerald-600 hover:underline">View all sales</Link>
            </div>
            {data.recentOrders.length === 0 ? (
              <EmptyBlock title="No orders yet" text="When a buyer pays for one of your listings, the order will show up here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3">Item</th>
                      <th className="py-2 pr-3">Buyer</th>
                      <th className="py-2 pr-3">Amount</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentOrders.map((order) => (
                      <tr key={order._id} className="border-b border-border/60 last:border-0">
                        <td className="py-3 pr-3">
                          <Link href={`/dashboard/user/orders/${order._id}`} className="font-medium hover:text-emerald-600">
                            {order.listing?.title || "Listing"}
                          </Link>
                        </td>
                        <td className="py-3 pr-3 text-muted-foreground">{order.buyer?.name || "Buyer"}</td>
                        <td className="py-3 pr-3 font-semibold">{formatTaka(order.amount)}</td>
                        <td className="py-3 pr-3">
                          <span className={`${badgeClass} ${orderStatusStyles[order.status] || "bg-muted"}`}>{statusLabel(order.status)}</span>
                        </td>
                        <td className="py-3 pr-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
