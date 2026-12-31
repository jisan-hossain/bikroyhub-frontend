"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import OrdersPanel from "@/components/dashboard/OrdersPanel";

export default function SellerPurchasesPage() {
  return (
    <DashboardShell role="seller" title="My Purchases" description="Orders you placed as a buyer with this account.">
      <OrdersPanel mode="buyer" />
    </DashboardShell>
  );
}
