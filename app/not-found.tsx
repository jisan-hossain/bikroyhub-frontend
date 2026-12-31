import Link from "next/link";
import { SearchX } from "lucide-react";
import { pageContainerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export default function NotFound() {
  return (
    <div className={`${pageContainerClass} py-20`}>
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
        <SearchX className="mx-auto h-12 w-12 text-emerald-600" />
        <p className="mt-4 text-5xl font-extrabold text-emerald-600">404</p>
        <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/" className={primaryButtonClass}>Go Home</Link>
          <Link href="/listings" className={secondaryButtonClass}>Browse Listings</Link>
        </div>
      </div>
    </div>
  );
}
