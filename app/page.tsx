"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CreditCard,
  MessageSquareHeart,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  UserPlus,
  PackageSearch,
} from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { apiFetch } from "@/lib/api";
import { pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import type { Category, Listing } from "@/lib/types";

const steps = [
  { title: "Create an account", text: "Sign up as a buyer or register your seller profile in seconds.", icon: UserPlus },
  { title: "Browse or list a product", text: "Search trusted listings or submit your own item for review.", icon: PackageSearch },
  { title: "Complete a secure transaction", text: "Pay safely through Stripe Checkout with verified pricing.", icon: CreditCard },
  { title: "Receive & review", text: "Get the product, mark it delivered and leave a review.", icon: MessageSquareHeart },
];

const why = [
  { title: "Verified Sellers", text: "Seller applications are reviewed and approved by admins.", icon: BadgeCheck },
  { title: "Moderated Listings", text: "Every new listing is checked before it goes live.", icon: ShieldCheck },
  { title: "Secure Payments", text: "Stripe Checkout with server-side payment verification.", icon: CreditCard },
  { title: "Community Reviews", text: "Real reviews from buyers after delivered orders.", icon: MessageSquareHeart },
  { title: "AI Shopping Assistant", text: "Describe what you need and get matching real listings.", icon: Bot },
];

const categoryEmoji: Record<string, string> = {
  electronics: "📱",
  furniture: "🛋️",
  vehicles: "🏍️",
  books: "📚",
  fashion: "👕",
  "home appliances": "🧺",
  property: "🏠",
  sports: "🏏",
};

export default function HomePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ listings: Listing[] }>("/api/listings?featured=true&limit=8&sort=newest", { auth: false })
      .then((data) => active && setListings(data.listings || []))
      .catch(() => {})
      .finally(() => active && setLoadingListings(false));
    apiFetch<{ categories: Category[] }>("/api/categories", { auth: false })
      .then((data) => active && setCategories(data.categories || []))
      .catch(() => {})
      .finally(() => active && setLoadingCategories(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white">
        <div className={`${pageContainerClass} grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24`}>
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100">
              <Sparkles className="h-3.5 w-3.5" /> Bangladesh&apos;s community marketplace
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Buy &amp; sell pre-loved products with confidence.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-emerald-50/85">
              Bechedaw.com connects local buyers and sellers with moderated listings, verified sellers, secure Stripe payments and an AI shopping assistant.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/become-seller" className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-amber-300">
                <Store className="h-4 w-4" /> Start Selling
              </Link>
              <Link href="/listings" className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20">
                <Search className="h-4 w-4" /> Explore Listings
              </Link>
            </div>
            {categories.length > 0 && (
              <p className="mt-6 text-xs text-emerald-100/75">
                Popular: {categories.slice(0, 5).map((category) => category.name).join(" · ")}
              </p>
            )}
          </div>
          <div className="relative hidden lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80"
              alt="Community marketplace shopping"
              className="aspect-[4/3] w-full rounded-3xl border border-white/15 object-cover shadow-2xl"
            />
            <div className="absolute -bottom-5 -left-5 rounded-2xl border border-white/15 bg-emerald-950/90 p-4 shadow-xl backdrop-blur">
              <p className="text-xs text-emerald-200">Secure checkout</p>
              <p className="mt-1 text-sm font-bold">Verified by our server</p>
            </div>
          </div>
        </div>
      </section>

      <section className={`${pageContainerClass} py-14`}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Handpicked for you</p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Featured Listings</h2>
          </div>
          <Link href="/listings" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:underline">
            View all listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loadingListings ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse overflow-hidden rounded-xl border border-border bg-card">
                <div className="aspect-[4/3] bg-muted" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-1/3 rounded bg-muted" />
                  <div className="h-5 w-3/4 rounded bg-muted" />
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-8 w-full rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <PackageSearch className="mx-auto h-10 w-10 text-muted-foreground" />
            <h3 className="mt-3 font-semibold">No featured listings yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Check back soon or browse all approved listings.</p>
            <Link href="/listings" className={`${primaryButtonClass} mt-4`}>Browse Listings</Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        )}
      </section>

      <section className={`${pageContainerClass} pb-14`}>
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Browse by type</p>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Popular Categories</h2>
        </div>
        {loadingCategories ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Categories will appear here once an admin adds them.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/listings?categoryId=${category._id}`}
                className="rounded-xl border border-border bg-card p-4 text-center transition hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-md"
              >
                <div className="text-3xl">{categoryEmoji[category.name.toLowerCase()] || "🛍️"}</div>
                <p className="mt-2 text-sm font-semibold">{category.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{category.listingCount || 0} listings</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-border bg-muted/30 py-14">
        <div className={pageContainerClass}>
          <div className="mb-8 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Simple &amp; safe</p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">How It Works</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-2xl font-extrabold text-muted-foreground/30">0{index + 1}</span>
                  </div>
                  <h3 className="mt-4 font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className={`${pageContainerClass} py-14`}>
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">Built for trust</p>
          <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Why Choose Bechedaw?</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {why.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-xl border border-border bg-card p-5 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className={`${pageContainerClass} pb-16`}>
        <div className="flex flex-col items-center justify-between gap-5 rounded-2xl bg-emerald-950 px-6 py-10 text-center text-white sm:flex-row sm:text-left lg:px-10">
          <div>
            <h2 className="text-2xl font-bold">Have something to sell?</h2>
            <p className="mt-2 max-w-xl text-sm text-emerald-100/80">
              List your unused items, reach local buyers and get paid securely through Stripe Checkout.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/become-seller" className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-emerald-950 hover:bg-amber-300">
              Start Selling <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/assistant" className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold hover:bg-white/10">
              <Bot className="h-4 w-4" /> Ask Assistant
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
