import Link from "next/link";
import { CategoryIcon } from "@/components/shared/category-icon";
import type { CategoryData } from "@/lib/api";

export function CategoryCard({
  category,
  showDescription = false,
}: {
  category: CategoryData;
  showDescription?: boolean;
}) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex h-full flex-col items-center gap-3 rounded-xl border bg-card p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <CategoryIcon
          slug={category.slug}
          className="size-7"
          aria-hidden="true"
        />
      </span>
      <span className="font-semibold">{category.name}</span>
      {showDescription && category.description && (
        <span className="text-sm text-muted-foreground">
          {category.description}
        </span>
      )}
      <span className="mt-auto text-sm text-muted-foreground">
        {category.listingCount}{" "}
        {category.listingCount === 1 ? "listing" : "listings"}
      </span>
    </Link>
  );
}
