import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { listingsHref, type ListingFilters } from "@/lib/listing-query";

function pageItems(current: number, total: number): (number | "gap")[] {
  const wanted = new Set([1, total, current - 1, current, current + 1]);
  const pages = [...wanted]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  pages.forEach((p, index) => {
    if (index > 0 && p - pages[index - 1] > 1) items.push("gap");
    items.push(p);
  });
  return items;
}

const base =
  "inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-lg border px-3 text-sm font-medium";

export function Pagination({
  page,
  totalPages,
  filters,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  filters?: ListingFilters;
  hrefFor?: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const href = (p: number) =>
    hrefFor ? hrefFor(p) : listingsHref({ ...filters, page: p });

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          rel="prev"
          className={`${base} bg-card hover:bg-accent`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={`${base} cursor-not-allowed bg-card opacity-50`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Previous
        </span>
      )}

      {pageItems(page, totalPages).map((item, index) =>
        item === "gap" ? (
          <span
            key={`gap-${index}`}
            aria-hidden="true"
            className="px-1 text-muted-foreground"
          >
            ...
          </span>
        ) : item === page ? (
          <span
            key={item}
            aria-current="page"
            className={`${base} border-primary bg-primary text-primary-foreground`}
          >
            {item}
          </span>
        ) : (
          <Link
            key={item}
            href={href(item)}
            aria-label={`Page ${item}`}
            className={`${base} bg-card hover:bg-accent`}
          >
            {item}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          href={href(page + 1)}
          rel="next"
          className={`${base} bg-card hover:bg-accent`}
        >
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={`${base} cursor-not-allowed bg-card opacity-50`}
        >
          Next
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
