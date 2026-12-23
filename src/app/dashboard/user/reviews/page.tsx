"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

type MyReview = {
  _id: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
  listing?: { _id: string; title: string };
};

export default function UserReviewsPage() {
  const query = useApiQuery<MyReview[]>(
    ["user-reviews"],
    "/api/v1/reviews/me?limit=20",
  );

  const reviews = query.data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Reviews"
        description="Reviews you submitted for delivered orders. Each delivered order can be reviewed once."
      />

      {query.isLoading ? (
        <div className="space-y-3" role="status" aria-label="Loading reviews">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      ) : query.isError ? (
        <div className="space-y-3">
          <ErrorState title="Could not load reviews" description={query.error.message} />
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => void query.refetch()}>
              Try again
            </Button>
          </div>
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews submitted yet"
          description="You can leave a review from an order details page once the order is delivered."
        >
          <Button asChild variant="outline">
            <Link href="/dashboard/user/orders">View my orders</Link>
          </Button>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id} className="rounded-xl border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/dashboard/user/orders/${review.orderId}`}
                  className="font-semibold hover:text-primary hover:underline"
                >
                  {review.listing?.title ?? `Order #${review.orderId.slice(-8)}`}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              <div
                className="mt-2 flex items-center gap-0.5"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`size-4 ${
                      i < review.rating ? "fill-amber-500 text-amber-500" : "text-border"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="mt-2 text-sm text-foreground">{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
