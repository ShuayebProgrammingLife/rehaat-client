import type { Metadata } from "next";
import { CategoryCard } from "@/components/categories/category-card";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { apiGet, type CategoryData } from "@/lib/api";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse ReHaat listings by category: electronics, furniture, vehicles, books, fashion and more.",
};

export default async function CategoriesPage() {
  let categories: CategoryData[] | null = null;
  try {
    categories = (await apiGet<CategoryData[]>("/api/v1/categories")).data;
  } catch {
    categories = null;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
      <p className="mt-2 text-muted-foreground">
        Pick a category to see what community members are selling.
      </p>

      <div className="mt-8">
        {categories === null ? (
          <ErrorState
            title="We couldn't load categories"
            retryHref="/categories"
          />
        ) : categories.length === 0 ? (
          <EmptyState
            title="No categories yet"
            description="Categories will appear here soon."
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
                showDescription
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
