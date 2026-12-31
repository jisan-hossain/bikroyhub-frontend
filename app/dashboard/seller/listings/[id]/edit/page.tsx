"use client";

import { useParams } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ListingForm from "@/components/dashboard/ListingForm";

export default function EditListingPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";

  return (
    <DashboardShell
      role="seller"
      title="Edit Listing"
      description="Update your product details. Saving sends the listing back to admin review."
    >
      <ListingForm listingId={id} />
    </DashboardShell>
  );
}
