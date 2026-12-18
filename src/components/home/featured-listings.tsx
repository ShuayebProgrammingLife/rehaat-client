import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ListingCard, LISTING_GRID } from "@/components/listings/listing-card";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { apiGet, type ListingCardData } from "@/lib/api";

export async function FeaturedListings() {
  let listings: ListingCardData[];
  try {
    listings = (
      await apiGet<ListingCardData[]>("/api/v1/listings/featured?limit=8")
    ).data;
  } catch {
    return (
      <ErrorState
        title="We couldn't load listings"
        description="The marketplace is taking a moment to respond. Please try again."
      />
    );
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        title="No listings yet"
        description="Be the first to list something. Approved listings will show up here."
      >
        <Button asChild>
          <Link href="/register?intent=sell">Start selling</Link>
        </Button>
      </EmptyState>
    );
  }

  return (
    <div className={LISTING_GRID}>
      {listings.map((listing) => (
        <ListingCard key={listing._id} listing={listing} />
      ))}
    </div>
  );
}
