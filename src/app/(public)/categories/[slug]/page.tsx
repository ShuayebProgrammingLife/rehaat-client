import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import {
  LISTING_GRID,
  ListingCard,
  ListingGridSkeleton,
} from "@/components/listings/listing-card";
import { Pagination } from "@/components/listings/pagination";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { CategoryIcon } from "@/components/shared/category-icon";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  apiGet,
  type CategoryDoc,
  type ListingCardData,
} from "@/lib/api";
import {
  PAGE_SIZE,
  SORT_OPTIONS,
  categoryHref,
  parseListingParams,
  type RawSearchParams,
  type SortValue,
} from "@/lib/listing-query";

type LoadResult =
  | { kind: "ok"; category: CategoryDoc }
  | { kind: "missing" }
  | { kind: "error" };

const loadCategory = cache(async (slug: string): Promise<LoadResult> => {
  try {
    const { data } = await apiGet<CategoryDoc>(
      `/api/v1/categories/${encodeURIComponent(slug)}`,
    );
    return { kind: "ok", category: data };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404)
      return { kind: "missing" };
    return { kind: "error" };
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadCategory(slug);
  if (result.kind !== "ok") return { title: "Category not found" };
  return {
    title: `${result.category.name} listings`,
    description:
      result.category.description ||
      `Browse ${result.category.name} listings on ReHaat.`,
  };
}

async function CategoryListings({
  slug,
  name,
  sort,
  page,
}: {
  slug: string;
  name: string;
  sort: SortValue;
  page: number;
}) {
  let items: ListingCardData[];
  let total = 0;
  let totalPages = 1;

  try {
    const query = new URLSearchParams({
      category: slug,
      sort,
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    const response = await apiGet<ListingCardData[]>(
      `/api/v1/listings?${query.toString()}`,
    );
    items = response.data;
    total = response.meta?.total ?? items.length;
    totalPages = response.meta?.totalPages ?? 1;
  } catch {
    return (
      <ErrorState
        title="We couldn't load listings"
        retryHref={categoryHref(slug, { sort, page })}
      />
    );
  }

  if (items.length === 0 && total > 0 && page > totalPages) {
    return (
      <EmptyState
        title="That page does not exist"
        description={`${name} has ${totalPages} ${totalPages === 1 ? "page" : "pages"} of listings.`}
      >
        <Button asChild>
          <Link href={categoryHref(slug, { sort })}>Go to the first page</Link>
        </Button>
      </EmptyState>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={`No ${name} listings yet`}
        description="Check back soon, or browse everything on the marketplace."
      >
        <Button asChild>
          <Link href="/listings">Browse all listings</Link>
        </Button>
      </EmptyState>
    );
  }

  const from = (page - 1) * PAGE_SIZE + 1;
  const to = from + items.length - 1;

  return (
    <>
      <p className="mb-4 text-sm text-muted-foreground" role="status">
        Showing {from}-{to} of {total} {total === 1 ? "listing" : "listings"}
      </p>
      <div className={LISTING_GRID}>
        {items.map((listing) => (
          <ListingCard key={listing._id} listing={listing} />
        ))}
      </div>
      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(p) => categoryHref(slug, { sort, page: p })}
      />
    </>
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const { sort, page } = parseListingParams(await searchParams);

  const result = await loadCategory(slug);
  if (result.kind === "missing") notFound();
  if (result.kind === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="We couldn't load this category"
          retryHref={categoryHref(slug)}
        />
      </div>
    );
  }

  const { category } = result;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: category.name },
        ]}
      />

      <header className="mt-6 flex flex-col gap-5 rounded-2xl bg-accent p-6 sm:flex-row sm:items-center sm:p-8">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CategoryIcon
            slug={category.slug}
            className="size-8"
            aria-hidden="true"
          />
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
          {category.description && (
            <p className="mt-1 max-w-2xl text-muted-foreground">
              {category.description}
            </p>
          )}
          <Link
            href={`/listings?category=${category.slug}`}
            className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Filter by price, condition and location
          </Link>
        </div>
      </header>

      <nav
        aria-label="Sort listings"
        className="mt-8 flex flex-wrap items-center gap-2"
      >
        <span className="mr-1 text-sm font-medium text-muted-foreground">
          Sort by
        </span>
        {SORT_OPTIONS.map((option) => (
          <Link
            key={option.value}
            href={categoryHref(slug, { sort: option.value })}
            aria-current={option.value === sort ? "true" : undefined}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${
              option.value === sort
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-accent"
            }`}
          >
            {option.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        <Suspense
          key={categoryHref(slug, { sort, page })}
          fallback={<ListingGridSkeleton count={PAGE_SIZE} />}
        >
          <CategoryListings
            slug={slug}
            name={category.name}
            sort={sort}
            page={page}
          />
        </Suspense>
      </div>
    </div>
  );
}
