import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActiveFilters } from "@/components/listings/active-filters";
import {
  ListingFiltersForm,
  type CategoryOption,
  type FilterMeta,
} from "@/components/listings/listing-filters-form";
import {
  BROWSE_GRID,
  ListingCard,
  ListingGridSkeleton,
} from "@/components/listings/listing-card";
import { ListingsToolbar } from "@/components/listings/listings-toolbar";
import { Pagination } from "@/components/listings/pagination";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  apiGet,
  type CategoryData,
  type ListingCardData,
  type ListingFilterMeta,
} from "@/lib/api";
import {
  PAGE_SIZE,
  hasActiveFilters,
  listingsHref,
  parseListingParams,
  toApiQuery,
  type ListingFilters,
  type RawSearchParams,
} from "@/lib/listing-query";

export const metadata: Metadata = {
  title: "Browse Listings",
  description:
    "Search and filter verified second-hand listings across Bangladesh.",
};

async function ListingResults({ filters }: { filters: ListingFilters }) {
  let items: ListingCardData[];
  let total = 0;
  let totalPages = 1;

  try {
    const response = await apiGet<ListingCardData[]>(
      `/api/v1/listings?${toApiQuery(filters)}`,
    );
    items = response.data;
    total = response.meta?.total ?? items.length;
    totalPages = response.meta?.totalPages ?? 1;
  } catch {
    return (
      <ErrorState
        title="We couldn't load listings"
        description="The marketplace is taking a moment to respond. Please try again."
        retryHref={listingsHref(filters)}
      />
    );
  }

  // The URL asked for a page past the end, for example from an old bookmark.
  if (items.length === 0 && total > 0 && filters.page > totalPages) {
    return (
      <EmptyState
        title="That page does not exist"
        description={`These results have ${totalPages} ${totalPages === 1 ? "page" : "pages"}.`}
      >
        <Button asChild>
          <Link href={listingsHref({ ...filters, page: 1 })}>
            Go to the first page
          </Link>
        </Button>
      </EmptyState>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="No listings match your filters"
        description={
          hasActiveFilters(filters)
            ? "Try removing a filter or searching with different words."
            : "There are no approved listings yet. Check back soon."
        }
      >
        {hasActiveFilters(filters) && (
          <Button asChild>
            <Link href="/listings">Clear all filters</Link>
          </Button>
        )}
      </EmptyState>
    );
  }

  const from = (filters.page - 1) * PAGE_SIZE + 1;
  const to = from + items.length - 1;

  return (
    <>
      <p className="mb-4 text-sm text-muted-foreground" role="status">
        Showing {from}-{to} of {total} {total === 1 ? "listing" : "listings"}
      </p>
      <div className={BROWSE_GRID}>
        {items.map((listing) => (
          <ListingCard key={listing._id} listing={listing} />
        ))}
      </div>
      <Pagination
        page={filters.page}
        totalPages={totalPages}
        filters={filters}
      />
    </>
  );
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const filters = parseListingParams(await searchParams);

  const [categoriesResult, metaResult] = await Promise.allSettled([
    apiGet<CategoryData[]>("/api/v1/categories"),
    apiGet<ListingFilterMeta>("/api/v1/listings/filters"),
  ]);

  const categories: CategoryOption[] =
    categoriesResult.status === "fulfilled"
      ? categoriesResult.value.data.map(({ slug, name, listingCount }) => ({
          slug,
          name,
          listingCount,
        }))
      : [];

  const meta: FilterMeta =
    metaResult.status === "fulfilled"
      ? metaResult.value.data
      : { minPrice: 0, maxPrice: 0, locations: [] };

  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.slug, c.name]),
  );
  // Changing any filter changes this key, so the filter form and results reset cleanly.
  const key = listingsHref(filters);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Browse Listings</h1>
      <p className="mt-2 text-muted-foreground">
        Search, filter and sort verified second-hand listings.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24 rounded-xl border bg-card p-5">
            <ListingFiltersForm
              key={key}
              categories={categories}
              meta={meta}
              filters={filters}
            />
          </div>
        </aside>

        <div className="min-w-0">
          <ListingsToolbar
            key={key}
            filters={filters}
            categories={categories}
            meta={meta}
          />
          <ActiveFilters filters={filters} categoryNames={categoryNames} />
          <Suspense
            key={key}
            fallback={
              <ListingGridSkeleton count={PAGE_SIZE} className={BROWSE_GRID} />
            }
          >
            <ListingResults filters={filters} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
