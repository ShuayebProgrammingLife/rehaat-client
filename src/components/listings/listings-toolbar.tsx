"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  ListingFiltersForm,
  type CategoryOption,
  type FilterMeta,
} from "@/components/listings/listing-filters-form";
import {
  SORT_OPTIONS,
  activeFilterCount,
  listingsHref,
  type ListingFilters,
  type SortValue,
} from "@/lib/listing-query";

type Props = {
  filters: ListingFilters;
  categories: CategoryOption[];
  meta: FilterMeta;
};

export function ListingsToolbar({ filters, categories, meta }: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(filters);

  function go(next: Partial<ListingFilters>) {
    startTransition(() => {
      router.push(listingsHref({ ...filters, ...next, page: 1 }));
    });
  }

  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
      <form
        role="search"
        className="relative flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          const query = new FormData(e.currentTarget).get("q");
          go({ q: typeof query === "string" ? query.trim() : "" });
        }}
      >
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          key={filters.q}
          type="search"
          name="q"
          defaultValue={filters.q}
          aria-label="Search listings by title or description"
          placeholder="Search by title or description"
          className="h-11 bg-card pl-9"
        />
      </form>

      <div className="flex gap-3">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              className="h-11 flex-1 bg-card sm:flex-none lg:hidden"
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filters{count > 0 ? ` (${count})` : ""}
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-80 max-w-[90vw] overflow-y-auto"
          >
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription className="sr-only">
                Filter listings by category, price, condition and location.
              </SheetDescription>
            </SheetHeader>
            <div className="px-4 pb-6">
              <ListingFiltersForm
                categories={categories}
                meta={meta}
                filters={filters}
                onApplied={() => setOpen(false)}
              />
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex-1 sm:flex-none">
          <label htmlFor="listing-sort" className="sr-only">
            Sort listings
          </label>
          <select
            id="listing-sort"
            value={filters.sort}
            onChange={(e) => go({ sort: e.target.value as SortValue })}
            className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm sm:w-52"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
