"use client";

import DashboardShell from "@/components/dashboard/DashboardShell";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default function UserProfilePage() {
  return (
    <DashboardShell role="user" title="Profile Settings" description="Update your personal information and profile photo.">
      <ProfileForm />
    </DashboardShell>
  );
}
