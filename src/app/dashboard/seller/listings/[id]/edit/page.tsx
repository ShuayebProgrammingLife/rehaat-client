"use client";

import { useParams } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { ListingForm, type ListingFormInitial } from "@/components/seller/listing-form";
import { ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/lib/api-client";

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const query = useApiQuery<ListingFormInitial>(
    ["seller-listing", id],
    `/api/v1/seller/listings/${encodeURIComponent(id)}`,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Edit Listing"
        description="Update your listing details. Approved listings return to review after editing."
      />

      {query.isLoading ? (
        <div className="space-y-4 rounded-xl border bg-card p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : query.isError || !query.data?.data ? (
        <div className="space-y-3">
          <ErrorState
            title="Could not load listing"
            description={query.error?.message || "Listing not found."}
          />
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => void query.refetch()}>
              Try again
            </Button>
          </div>
        </div>
      ) : query.data.data.status === "sold" ? (
        <ErrorState
          title="Sold listings cannot be edited"
          description="This item has already been sold and is kept for order history."
        />
      ) : (
        <ListingForm key={query.data.data._id} initial={query.data.data} />
      )}
    </div>
  );
}
