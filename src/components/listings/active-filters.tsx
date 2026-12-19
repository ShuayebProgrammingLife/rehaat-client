import Link from "next/link";
import { X } from "lucide-react";
import { CONDITION_LABELS, formatBDT } from "@/lib/format";
import {
  hasActiveFilters,
  listingsHref,
  type ListingFilters,
} from "@/lib/listing-query";

type Chip = { key: string; label: string; href: string };

export function ActiveFilters({
  filters,
  categoryNames,
}: {
  filters: ListingFilters;
  categoryNames: Record<string, string>;
}) {
  if (!hasActiveFilters(filters)) return null;

  const base: ListingFilters = { ...filters, page: 1 };
  const chips: Chip[] = [];

  if (filters.q) {
    chips.push({
      key: "q",
      label: `Search: ${filters.q}`,
      href: listingsHref({ ...base, q: "" }),
    });
  }
  for (const slug of filters.category) {
    chips.push({
      key: `category-${slug}`,
      label: categoryNames[slug] ?? slug,
      href: listingsHref({
        ...base,
        category: filters.category.filter((item) => item !== slug),
      }),
    });
  }
  for (const value of filters.condition) {
    chips.push({
      key: `condition-${value}`,
      label: CONDITION_LABELS[value],
      href: listingsHref({
        ...base,
        condition: filters.condition.filter((item) => item !== value),
      }),
    });
  }
  if (filters.location) {
    chips.push({
      key: "location",
      label: filters.location,
      href: listingsHref({ ...base, location: "" }),
    });
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const { minPrice, maxPrice } = filters;
    const label =
      minPrice !== undefined && maxPrice !== undefined
        ? `${formatBDT(minPrice)} to ${formatBDT(maxPrice)}`
        : minPrice !== undefined
          ? `From ${formatBDT(minPrice)}`
          : `Up to ${formatBDT(maxPrice as number)}`;
    chips.push({
      key: "price",
      label,
      href: listingsHref({ ...base, minPrice: undefined, maxPrice: undefined }),
    });
  }

  return (
    <div
      className="mb-5 flex flex-wrap items-center gap-2"
      aria-label="Active filters"
    >
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          aria-label={`Remove filter: ${chip.label}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 py-1 text-sm font-medium text-primary hover:bg-accent/70"
        >
          {chip.label}
          <X className="size-3.5" aria-hidden="true" />
        </Link>
      ))}
      <Link
        href="/listings"
        className="px-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        Clear all
      </Link>
    </div>
  );
}
