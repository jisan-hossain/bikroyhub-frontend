"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";

export default function DashboardRedirectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/dashboard");
      return;
    }
    if (user.role === "admin") router.replace("/dashboard/admin");
    else if (user.role === "seller") router.replace("/dashboard/seller");
    else router.replace("/dashboard/user");
  }, [user, loading, router]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
      <p className="text-sm text-muted-foreground">Opening your dashboard...</p>
    </div>
  );
}
