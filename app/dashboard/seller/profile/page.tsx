"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default function SellerProfilePage() {
  return (
    <DashboardShell role="seller" title="Profile Settings" description="Update your seller profile and business details.">
      <ProfileForm seller />
    </DashboardShell>
  );
}
