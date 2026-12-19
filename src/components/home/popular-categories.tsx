import Link from "next/link";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { apiGet, type CategoryData } from "@/lib/api";

import { CategoryIcon } from "@/components/shared/category-icon";

const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6";

export function CategoryGridSkeleton() {
  return (
    <div className={GRID} role="status" aria-label="Loading categories">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-40 animate-pulse rounded-xl border bg-muted"
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export async function PopularCategories() {
  let categories: CategoryData[];
  try {
    categories = (await apiGet<CategoryData[]>("/api/v1/categories")).data;
  } catch {
    return <ErrorState title="We couldn't load categories" />;
  }

  if (categories.length === 0) {
    return (
      <EmptyState
        title="No categories yet"
        description="Categories will appear here soon."
      />
    );
  }

  return (
    <div className={GRID}>
      {categories.map((category) => {
        return (
          <Link
            key={category._id}
            href={`/categories/${category.slug}`}
            className="group flex h-full flex-col items-center gap-3 rounded-xl border bg-card p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <span className="text-xl font-semibold" aria-hidden="true">
                {category.name.charAt(0).toUpperCase()}
              </span>
            </span>
            <span className="font-semibold">{category.name}</span>
            <span className="text-sm text-muted-foreground">
              {category.listingCount}{" "}
              {category.listingCount === 1 ? "listing" : "listings"}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
