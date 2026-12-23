import { Star } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { apiGet } from "@/lib/api";
import { formatDate } from "@/lib/format";

type PublicReview = {
  _id: string;
  rating: number;
  comment: string;
  reviewerFirstName: string;
  createdAt: string;
};

export async function ListingReviews({ listingId }: { listingId: string }) {
  let reviews: PublicReview[] = [];
  try {
    reviews = (
      await apiGet<PublicReview[]>(
        `/api/v1/listings/${encodeURIComponent(listingId)}/reviews?limit=10`,
      )
    ).data;
  } catch {
    reviews = [];
  }

  if (reviews.length === 0) {
    return (
      <EmptyState
        title="No reviews yet"
        description="Buyers can review a seller after their order has been delivered."
      />
    );
  }

  return (
    <ul className="space-y-4">
      {reviews.map((review) => (
        <li key={review._id} className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{review.reviewerFirstName}</span>
              <span className="flex items-center gap-0.5 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`size-3.5 ${i < review.rating ? "fill-amber-500 text-amber-500" : "text-border"}`}
                    aria-hidden="true"
                  />
                ))}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
          </div>
          <p className="mt-2 text-sm text-foreground">{review.comment}</p>
        </li>
      ))}
    </ul>
  );
}
