"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import OrdersPanel from "@/components/dashboard/OrdersPanel";

export default function SellerSalesPage() {
  return (
    <DashboardShell role="seller" title="My Sales" description="Paid orders for your listings. Open an order to mark it shipped.">
      <OrdersPanel mode="seller" />
    </DashboardShell>
  );
}
