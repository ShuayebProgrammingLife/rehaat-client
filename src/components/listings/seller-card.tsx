import { BadgeCheck, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ListingDetail } from "@/lib/api";

export function SellerCard({ seller }: { seller: ListingDetail["seller"] }) {
  if (!seller) {
    return (
      <div className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
        Seller information is unavailable.
      </div>
    );
  }

  const memberSince = seller.createdAt
    ? new Date(seller.createdAt).getUTCFullYear()
    : null;

  return (
    <section
      aria-labelledby="seller-heading"
      className="rounded-xl border bg-card p-5"
    >
      <h2
        id="seller-heading"
        className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
      >
        Seller
      </h2>
      <div className="mt-4 flex items-center gap-3">
        <Avatar className="size-12 shrink-0">
          <AvatarImage src={seller.image ?? undefined} alt="" />
          <AvatarFallback className="flex size-12 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
            {seller.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-semibold">{seller.name}</p>
          {seller.businessName && (
            <p className="truncate text-sm text-muted-foreground">
              {seller.businessName}
            </p>
          )}
        </div>
      </div>

      <ul className="mt-4 space-y-2 text-sm">
        {seller.sellerStatus === "approved" && (
          <li className="flex items-center gap-2 font-medium text-success">
            <BadgeCheck className="size-4" aria-hidden="true" />
            Verified seller
          </li>
        )}
        <li className="flex items-center gap-2 text-muted-foreground">
          <Star className="size-4 text-amber-500" aria-hidden="true" />
          {seller.rating && seller.rating.count > 0
            ? `${seller.rating.average} (${seller.rating.count} ${seller.rating.count === 1 ? "review" : "reviews"})`
            : "No reviews yet"}
        </li>
        {memberSince && (
          <li className="text-muted-foreground">Member since {memberSince}</li>
        )}
      </ul>
    </section>
  );
}
