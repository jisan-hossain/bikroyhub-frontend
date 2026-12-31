"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Heart, PackageCheck, ShoppingBag, Wallet } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StatCard from "@/components/dashboard/StatCard";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/ui/DataStates";
import { apiFetch } from "@/lib/api";
import { badgeClass, cardClass } from "@/lib/ui";
import { orderStatusStyles, paymentStatusStyles } from "@/lib/badges";
import { formatDate, formatTaka, statusLabel } from "@/lib/utils";
import type { Order } from "@/lib/types";

interface UserDashboard {
  stats: {
    totalOrders: number;
    totalAmountSpent: number;
    wishlistCount: number;
    orderStatus: Array<{ status: string; count: number }>;
  };
  recentOrders: Order[];
  recentReviews: Array<{ _id: string; orderId: string; rating: number; comment: string; listingTitle: string; createdAt: string }>;
}

export default function UserDashboardPage() {
  const [data, setData] = useState<UserDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await apiFetch<UserDashboard>("/api/dashboard/user"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardShell role="user" title="Buyer Dashboard" description="Track your orders, spending and reviews.">
      {loading ? (
        <LoadingBlock />
      ) : error || !data ? (
        <ErrorBlock message={error || "Could not load dashboard"} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Orders" value={data.stats.totalOrders} icon={ShoppingBag} />
            <StatCard label="Total Spent" value={formatTaka(data.stats.totalAmountSpent)} icon={Wallet} />
            <StatCard label="Wishlist Items" value={data.stats.wishlistCount} icon={Heart} />
            <StatCard
              label="Delivered"
              value={data.stats.orderStatus.find((row) => row.status === "delivered")?.count || 0}
              icon={PackageCheck}
            />
          </div>

          <div className={cardClass}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Recent Orders</h2>
              <Link href="/dashboard/user/orders" className="text-sm font-semibold text-emerald-600 hover:underline">
                View all
              </Link>
            </div>
            {data.recentOrders.length === 0 ? (
              <EmptyBlock
                title="No orders yet"
                text="When you buy a listing, your orders will appear here."
                action={
                  <Link href="/listings" className="text-sm font-semibold text-emerald-600 hover:underline">
                    Browse listings
                  </Link>
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3">Item</th>
                      <th className="py-2 pr-3">Amount</th>
                      <th className="py-2 pr-3">Payment</th>
                      <th className="py-2 pr-3">Order</th>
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
                        <td className="py-3 pr-3 font-semibold">{formatTaka(order.amount)}</td>
                        <td className="py-3 pr-3">
                          <span className={`${badgeClass} ${paymentStatusStyles[order.paymentStatus] || "bg-muted"}`}>
                            {statusLabel(order.paymentStatus)}
                          </span>
                        </td>
                        <td className="py-3 pr-3">
                          <span className={`${badgeClass} ${orderStatusStyles[order.status] || "bg-muted"}`}>
                            {statusLabel(order.status)}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className={cardClass}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Recent Reviews</h2>
              <Link href="/dashboard/user/reviews" className="text-sm font-semibold text-emerald-600 hover:underline">
                View all
              </Link>
            </div>
            {data.recentReviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">You have not reviewed any delivered orders yet.</p>
            ) : (
              <ul className="space-y-3">
                {data.recentReviews.map((review) => (
                  <li key={review._id} className="rounded-lg border border-border p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{review.listingTitle || "Order"}</p>
                      <span className="text-amber-600">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                    </div>
                    <p className="mt-1 text-muted-foreground">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
