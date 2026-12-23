"use client";

import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { LISTING_GRID, ListingCard, ListingGridSkeleton } from "@/components/listings/listing-card";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import type { ListingCardData } from "@/lib/api";
import { apiFetch, useApiMutation, useApiQuery } from "@/lib/api-client";

const QUERY_KEY = ["user-wishlist"] as const;

export default function UserWishlistPage() {
  const queryClient = useQueryClient();
  const query = useApiQuery<ListingCardData[]>(QUERY_KEY, "/api/v1/wishlist");

  const removeMutation = useApiMutation(
    (listingId: string) =>
      apiFetch(`/api/v1/wishlist/${encodeURIComponent(listingId)}`, {
        method: "DELETE",
      }),
    {
      onSuccess: () => {
        toast.success("Removed from wishlist");
        void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      },
      onError: (err) => toast.error(err.message),
    },
  );

  const items = query.data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wishlist"
        description="Saved listings you want to revisit or buy later."
      />

      {query.isLoading ? (
        <ListingGridSkeleton count={4} />
      ) : query.isError ? (
        <div className="space-y-3">
          <ErrorState title="Could not load wishlist" description={query.error.message} />
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => void query.refetch()}>
              Try again
            </Button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap Save to wishlist on any listing to keep track of it here."
        >
          <Button asChild>
            <Link href="/listings">Browse listings</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className={LISTING_GRID}>
          {items.map((listing) => (
            <div key={listing._id} className="flex flex-col gap-2">
              <ListingCard listing={listing} />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={removeMutation.isPending}
                onClick={() => removeMutation.mutate(listing._id)}
                className="w-full gap-1.5 text-destructive hover:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
