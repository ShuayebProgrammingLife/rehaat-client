import Link from "next/link";
import { CalendarDays, Eye, MapPin } from "lucide-react";
import { ConditionBadge } from "@/components/listings/listing-card";
import type { ListingDetail } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";

export function ListingSummary({ listing }: { listing: ListingDetail }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <ConditionBadge condition={listing.condition} />
        {listing.category && (
          <Link
            href={`/categories/${listing.category.slug}`}
            className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold hover:bg-accent"
          >
            {listing.category.name}
          </Link>
        )}
        {listing.status === "sold" && (
          <span className="rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold text-background">
            Sold
          </span>
        )}
      </div>

      <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
        {listing.title}
      </h1>
      <p className="text-3xl font-bold tabular-nums text-primary">
        {formatBDT(listing.price)}
      </p>

      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <MapPin className="size-4" aria-hidden="true" />
          {listing.location}
        </li>
        <li className="flex items-center gap-1.5">
          <CalendarDays className="size-4" aria-hidden="true" />
          Posted {formatDate(listing.createdAt)}
        </li>
        <li className="flex items-center gap-1.5">
          <Eye className="size-4" aria-hidden="true" />
          {listing.views} {listing.views === 1 ? "view" : "views"}
        </li>
      </ul>
    </div>
  );
}
