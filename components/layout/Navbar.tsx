"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  ShoppingBag,
  Store,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import SafeImage from "@/components/ui/SafeImage";
import { apiFetch } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/assistant", label: "Assistant" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      setNotifications([]);
      return;
    }
    let cancelled = false;
    apiFetch<{ notifications: NotificationItem[]; unreadCount: number }>("/api/notifications")
      .then((data) => {
        if (cancelled) return;
        setNotifications(data.notifications || []);
        setUnread(data.unreadCount || 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  const dashboardHref =
    user?.role === "admin" ? "/dashboard/admin" : user?.role === "seller" ? "/dashboard/seller" : "/dashboard/user";

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    router.push(`/listings?search=${encodeURIComponent(search.trim())}`);
    setMobileOpen(false);
  }

  async function markAllRead() {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      setUnread(0);
      setNotifications((items) => items.map((item) => ({ ...item, read: true })));
    } catch {
      // ignore
    }
  }

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Store className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Bechedaw<span className="text-brand-600">.com</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(link.href) ? "bg-brand-50 text-brand-700" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden max-w-xs flex-1 items-center md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search listings..."
              aria-label="Search listings"
              className="w-full rounded-full border border-border bg-muted/50 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-2">
          {!loading && user ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => {
                    setNotifOpen((open) => !open);
                    setMenuOpen(false);
                  }}
                  className="relative rounded-full p-2 hover:bg-muted"
                >
                  <Bell className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-3 shadow-xl">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-semibold">Notifications</p>
                      {unread > 0 && (
                        <button type="button" onClick={markAllRead} className="text-xs text-brand-600 hover:underline">
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-4 text-center text-xs text-muted-foreground">No notifications yet</p>
                      ) : (
                        notifications.slice(0, 8).map((item) => (
                          <Link
                            key={item._id}
                            href={item.link || dashboardHref}
                            onClick={() => setNotifOpen(false)}
                            className={`block rounded-lg p-2 text-xs hover:bg-muted ${item.read ? "opacity-70" : "bg-brand-50/60"}`}
                          >
                            <p className="font-semibold">{item.title}</p>
                            <p className="mt-0.5 text-muted-foreground">{item.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((open) => !open);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-2 text-sm hover:bg-muted"
                >
                  {user.profileImage || user.image ? (
                    <SafeImage
                      src={user.profileImage || user.image || ""}
                      fallback="/images/avatar-placeholder.svg"
                      alt={user.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </span>
                  )}
                  <span className="max-w-24 truncate font-medium">{user.name}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card p-2 shadow-xl">
                    <p className="px-3 py-2 text-xs text-muted-foreground">
                      {user.email} · {user.role}
                    </p>
                    <Link href={dashboardHref} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted">
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    {user.role === "seller" && (
                      <Link href="/dashboard/seller/listings" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted">
                        <PlusCircle className="h-4 w-4" /> My Listings
                      </Link>
                    )}
                    <Link href="/dashboard/user/orders" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted">
                      <ShoppingBag className="h-4 w-4" /> My Orders
                    </Link>
                    <Link href="/wishlist" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted">
                      <Heart className="h-4 w-4" /> Wishlist
                    </Link>
                    <Link href="/dashboard/user/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted">
                      <User className="h-4 w-4" /> Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={signOut}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            !loading && (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                  Login
                </Link>
                <Link href="/register" className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                  Register
                </Link>
              </div>
            )
          )}

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-lg p-2 hover:bg-muted lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-3 lg:hidden">
          <form onSubmit={submitSearch} className="mb-3 md:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search listings..."
                className="w-full rounded-full border border-border bg-muted/50 py-2 pl-9 pr-3 text-sm outline-none"
              />
            </div>
          </form>
          <nav className="grid gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href={dashboardHref} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                  Dashboard
                </Link>
                <Link href="/dashboard/user/orders" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                  My Orders
                </Link>
                <Link href="/wishlist" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                  Wishlist
                </Link>
                <button type="button" onClick={signOut} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50">
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/login" className="rounded-lg border border-border px-3 py-2 text-center text-sm font-medium">
                  Login
                </Link>
                <Link href="/register" className="rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-semibold text-white">
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
