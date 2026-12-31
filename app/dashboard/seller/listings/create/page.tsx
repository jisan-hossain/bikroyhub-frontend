"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import ListingForm from "@/components/dashboard/ListingForm";

export default function CreateListingPage() {
  return (
    <DashboardShell
      role="seller"
      title="Create Listing"
      description="New listings are reviewed by an admin before they become visible to buyers."
    >
      <ListingForm />
    </DashboardShell>
  );
}
