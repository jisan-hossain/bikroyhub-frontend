"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Store } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { inputClass } from "@/lib/ui";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim()) return;
    setState("loading");
    try {
      const response = await apiFetch<{ message?: string }>("/api/newsletter", {
        method: "POST",
        body: { email: email.trim() },
        auth: false,
      });
      setState("done");
      setMessage(response.message || "Subscribed successfully");
      setEmail("");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Could not subscribe");
    }
  }

  return (
    <footer className="mt-16 border-t border-border bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Store className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold">Bechedaw<span className="text-emerald-600">.com</span></span>
          </Link>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Bangladesh&apos;s community buy &amp; sell marketplace. Buy and sell pre-owned products safely with verified sellers and moderated listings.
          </p>
          <div className="mt-4 flex items-center gap-3">
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="flex h-9 w-9 items-center justify-center rounded-full border border-border hover:bg-muted">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-sm font-bold hover:bg-muted">
              f
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-sm font-bold hover:bg-muted">
              ig
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/" className="hover:text-emerald-600">Home</Link></li>
            <li><Link href="/listings" className="hover:text-emerald-600">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-emerald-600">Categories</Link></li>
            <li><Link href="/assistant" className="hover:text-emerald-600">Bechedaw Assistant</Link></li>
            <li><Link href="/become-seller" className="hover:text-emerald-600">Become a Seller</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold">Company</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/about" className="hover:text-emerald-600">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-emerald-600">Contact</Link></li>
            <li><Link href="/terms" className="hover:text-emerald-600">Terms &amp; Conditions</Link></li>
          </ul>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@bechedaw.com</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Dhaka, Bangladesh</li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold">Newsletter</h3>
          <p className="mt-2 text-sm text-muted-foreground">Get updates about new listings and offers.</p>
          <form onSubmit={subscribe} className="mt-3 space-y-2">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
            <button
              type="submit"
              disabled={state === "loading"}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {state === "loading" ? "Subscribing..." : "Subscribe"}
            </button>
            {message && (
              <p className={`text-xs ${state === "error" ? "text-red-600" : "text-emerald-600"}`}>{message}</p>
            )}
          </form>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Bechedaw.com — All rights reserved.
      </div>
    </footer>
  );
}
