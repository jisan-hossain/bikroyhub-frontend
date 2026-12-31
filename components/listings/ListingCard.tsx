import Link from "next/link";
import { Eye, MapPin } from "lucide-react";
import { formatTaka, statusLabel } from "@/lib/utils";
import type { Listing } from "@/lib/types";

const conditionColors: Record<string, string> = {
  new: "bg-emerald-100 text-emerald-700",
  "like-new": "bg-sky-100 text-sky-700",
  used: "bg-amber-100 text-amber-800",
  refurbished: "bg-violet-100 text-violet-700",
};

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/listings/${listing._id}`} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        {listing.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No image</div>
        )}
        {listing.isFeatured && (
          <span className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-amber-950">
            Featured
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${conditionColors[listing.condition] || "bg-muted"}`}>
            {statusLabel(listing.condition)}
          </span>
          <span className="text-xs text-muted-foreground">{listing.categoryName || "Uncategorized"}</span>
        </div>
        <Link href={`/listings/${listing._id}`} className="mt-2 line-clamp-1 font-semibold hover:text-emerald-600">
          {listing.title}
        </Link>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{listing.description}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-lg font-bold text-emerald-600">{formatTaka(listing.price)}</p>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="h-3.5 w-3.5" /> {listing.views || 0}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" /> {listing.location}
        </div>
        <Link
          href={`/listings/${listing._id}`}
          className="mt-4 inline-flex items-center justify-center rounded-lg border border-emerald-600 px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
