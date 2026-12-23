import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { BuyPanel } from "@/components/listings/buy-panel";
import { CopyLinkButton } from "@/components/listings/copy-link-button";
import { ListingGallery } from "@/components/listings/listing-gallery";
import { ListingGridSkeleton } from "@/components/listings/listing-card";
import { ListingReviews } from "@/components/listings/listing-reviews";
import { ListingSummary } from "@/components/listings/listing-summary";
import { SellerCard } from "@/components/listings/seller-card";
import { SimilarListings } from "@/components/listings/similar-listings";
import { WishlistButton } from "@/components/listings/wishlist-button";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ErrorState } from "@/components/shared/empty-state";
import { ApiError, apiGet, type ListingDetail } from "@/lib/api";
import { CONDITION_LABELS, formatDate } from "@/lib/format";
import { getListingImages } from "@/lib/listing-images";

type LoadResult =
  | { kind: "ok"; listing: ListingDetail }
  | { kind: "missing" }
  | { kind: "error" };

// The API counts a view on every request, so cache() makes sure the page and
// generateMetadata share one request instead of counting the view twice.
const loadListing = cache(async (id: string): Promise<LoadResult> => {
  try {
    const { data } = await apiGet<ListingDetail>(
      `/api/v1/listings/${encodeURIComponent(id)}`,
    );
    return { kind: "ok", listing: data };
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 400)
    ) {
      return { kind: "missing" };
    }
    return { kind: "error" };
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await loadListing(id);
  if (result.kind !== "ok") return { title: "Listing not found" };

  const { listing } = result;
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
  };
}

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await loadListing(id);

  if (result.kind === "missing") notFound();
  if (result.kind === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="We couldn't load this listing"
          description="The marketplace is taking a moment to respond. Please try again."
          retryHref={`/listings/${id}`}
        />
      </div>
    );
  }

  const { listing } = result;
  const images = getListingImages(listing);
  const sold = listing.status === "sold";

  const details = [
    { label: "Condition", value: CONDITION_LABELS[listing.condition] },
    { label: "Category", value: listing.category?.name ?? "Uncategorized" },
    { label: "Location", value: listing.location },
    { label: "Posted", value: formatDate(listing.createdAt) },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Listings", href: "/listings" },
          ...(listing.category
            ? [
                {
                  label: listing.category.name,
                  href: `/categories/${listing.category.slug}`,
                },
              ]
            : []),
          { label: listing.title },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <ListingGallery
            images={images}
            title={listing.title}
            categorySlug={listing.category?.slug}
            sold={sold}
          />
        </div>

        {/* On phones this sits right under the photos. On desktop it stays in view while scrolling. */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <div className="space-y-5 rounded-xl border bg-card p-6 shadow-sm">
            <ListingSummary listing={listing} />
            <BuyPanel
              listingId={listing._id}
              sellerId={listing.sellerId}
              sold={sold}
            />
            {!sold && <WishlistButton listingId={listing._id} />}
            <CopyLinkButton />
            <p className="flex gap-2 text-sm text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              Payments are processed securely and verified by ReHaat.
            </p>
          </div>
          <SellerCard seller={listing.seller} />
        </div>

        <section
          aria-labelledby="description-heading"
          className="min-w-0 lg:col-start-1 lg:row-start-2"
        >
          <h2 id="description-heading" className="text-xl font-semibold">
            Description
          </h2>
          <p className="mt-3 whitespace-pre-line text-base leading-relaxed">
            {listing.description}
          </p>

          <h2 className="mt-8 text-xl font-semibold">Details</h2>
          <dl className="mt-3 divide-y rounded-xl border bg-card">
            {details.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[8rem_1fr] gap-4 px-4 py-3 text-sm"
              >
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="reviews-heading"
          className="min-w-0 lg:col-start-1 lg:row-start-3"
        >
          <h2 id="reviews-heading" className="mb-3 text-xl font-semibold">
            Reviews
          </h2>
          <ListingReviews listingId={listing._id} />
        </section>
      </div>

      {listing.category && (
        <Suspense
          fallback={
            <ListingGridSkeleton
              count={4}
              className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
            />
          }
        >
          <SimilarListings
            categorySlug={listing.category.slug}
            excludeId={listing._id}
          />
        </Suspense>
      )}
    </div>
  );
}
