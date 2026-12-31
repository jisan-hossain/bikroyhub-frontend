"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  BarChart3,
  FolderTree,
  Heart,
  LayoutDashboard,
  ListPlus,
  Package,
  PlusCircle,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

type DashRole = "user" | "seller" | "admin";

const navItems: Record<DashRole, Array<{ href: string; label: string; icon: React.ComponentType<{ className?: string }> }>> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/become-seller", label: "Become a Seller", icon: Store },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: User },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
    { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: ReceiptText },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/seller/profile", label: "Profile Settings", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: ShieldCheck },
    { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Package },
    { href: "/dashboard/admin/categories", label: "Manage Categories", icon: FolderTree },
    { href: "/dashboard/admin/orders", label: "Manage Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/payments", label: "Transactions", icon: Wallet },
    { href: "/dashboard/admin/reviews", label: "Manage Reviews", icon: Star },
  ],
};

export default function DashboardShell({
  role,
  title,
  description,
  actions,
  children,
}: {
  role: DashRole;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (!loading && user) {
      if (role === "admin" && user.role !== "admin") router.replace("/unauthorized");
      if (role === "seller" && user.role !== "seller") router.replace("/unauthorized");
    }
  }, [loading, user, role, pathname, router]);

  if (loading || !user) {
    return (
      <div className={pageContainerClass}>
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (role === "admin" && user.role !== "admin") {
    return (
      <div className={pageContainerClass}>
        <div className="mx-auto mt-16 max-w-md rounded-xl border border-border bg-card p-8 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 text-xl font-bold">Admin access only</h1>
          <p className="mt-2 text-sm text-muted-foreground">You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  if (role === "seller" && user.role !== "seller") {
    return (
      <div className={pageContainerClass}>
        <div className="mx-auto mt-16 max-w-md rounded-xl border border-border bg-card p-8 text-center">
          <Store className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 text-xl font-bold">Seller access only</h1>
          <p className="mt-2 text-sm text-muted-foreground">Apply to become a seller to access this dashboard.</p>
          <Link href="/become-seller" className={`${primaryButtonClass} mt-4`}>Become a Seller</Link>
        </div>
      </div>
    );
  }

  if (role === "seller" && user.sellerStatus !== "approved") {
    const rejected = user.sellerStatus === "rejected";
    return (
      <div className={pageContainerClass}>
        <div className="mx-auto mt-12 max-w-xl rounded-xl border border-border bg-card p-8 text-center shadow-sm">
          {rejected ? (
            <ShieldCheck className="mx-auto h-10 w-10 text-red-500" />
          ) : (
            <ListPlus className="mx-auto h-10 w-10 text-amber-500" />
          )}
          <h1 className="mt-4 text-2xl font-bold">
            {rejected ? "Your seller application was rejected" : "Seller account pending approval"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {rejected
              ? "Your application was not approved. You can update your details and apply again from the Become a Seller page."
              : "An admin must approve your seller account before you can create listings or access seller tools. You can submit your business details below if you have not done so yet."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/become-seller" className={primaryButtonClass}>
              {rejected ? "Reapply" : "Seller application"}
            </Link>
            <Link href="/dashboard/user" className={secondaryButtonClass}>Go to Buyer Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  const items = navItems[role];
  const isActive = (href: string) => {
    if (href === pathname) return true;
    if (href === `/dashboard/${role}` || href === "/wishlist") return false;
    if (href.endsWith("/create")) return pathname === href;
    return pathname.startsWith(`${href}/`);
  };

  return (
    <div className={`${pageContainerClass} py-8`}>
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-64 lg:shrink-0">
          <div className="rounded-xl border border-border bg-card p-3">
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {role} dashboard
            </p>
            <nav className="flex gap-1 overflow-x-auto lg:flex-col">
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive(item.href)
                        ? "bg-emerald-600 text-white"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
            </div>
            {actions}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
