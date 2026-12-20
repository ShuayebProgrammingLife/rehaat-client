import { CategoryCard } from "@/components/categories/category-card";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { apiGet, type CategoryData } from "@/lib/api";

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
      {categories.map((category) => (
        <CategoryCard key={category._id} category={category} />
      ))}
    </div>
  );
}
