"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Condition } from "@/lib/api";
import { CONDITION_LABELS, formatBDT } from "@/lib/format";
import {
  CONDITION_VALUES,
  listingsHref,
  type ListingFilters,
} from "@/lib/listing-query";

export type CategoryOption = {
  slug: string;
  name: string;
  listingCount: number;
};
export type FilterMeta = {
  minPrice: number;
  maxPrice: number;
  locations: string[];
};

type Props = {
  categories: CategoryOption[];
  meta: FilterMeta;
  filters: ListingFilters;
  onApplied?: () => void;
};

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function parsePrice(text: string): number | undefined | "invalid" {
  if (text.trim() === "") return undefined;
  const number = Number(text);
  if (!Number.isFinite(number) || number < 0) return "invalid";
  return Math.floor(number);
}

export function ListingFiltersForm({
  categories,
  meta,
  filters,
  onApplied,
}: Props) {
  const router = useRouter();
  const uid = useId();
  const [pending, startTransition] = useTransition();

  const [category, setCategory] = useState<string[]>(filters.category);
  const [condition, setCondition] = useState<Condition[]>(filters.condition);
  const [location, setLocation] = useState(filters.location);
  const [minPrice, setMinPrice] = useState(filters.minPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);

  function apply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const min = parsePrice(minPrice);
    const max = parsePrice(maxPrice);

    if (min === "invalid" || max === "invalid") {
      setError("Enter prices as whole numbers, for example 5000");
      return;
    }
    if (min !== undefined && max !== undefined && min > max) {
      setError("Minimum price cannot be higher than the maximum price");
      return;
    }

    setError(null);
    startTransition(() => {
      router.push(
        listingsHref({
          ...filters,
          category,
          condition,
          location,
          minPrice: min,
          maxPrice: max,
          page: 1,
        }),
      );
    });
    onApplied?.();
  }

  function clearAll() {
    startTransition(() => {
      router.push("/listings");
    });
    onApplied?.();
  }

  // Keep a location from the URL selectable even if it is not in the list (for example "dhaka").
  const locationOptions =
    !location || meta.locations.includes(location)
      ? meta.locations
      : [location, ...meta.locations];

  const legend = "mb-2 text-sm font-semibold";
  const checkbox = "size-4 shrink-0 accent-primary";

  return (
    <form onSubmit={apply} className="flex flex-col gap-6" noValidate>
      <fieldset>
        <legend className={legend}>Category</legend>
        <div className="flex flex-col gap-2">
          {categories.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Categories are unavailable.
            </p>
          )}
          {categories.map((item) => (
            <label
              key={item.slug}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                className={checkbox}
                checked={category.includes(item.slug)}
                onChange={() => setCategory((list) => toggle(list, item.slug))}
              />
              <span className="flex-1">{item.name}</span>
              <span className="text-muted-foreground tabular-nums">
                {item.listingCount}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Price range (BDT)</legend>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label htmlFor={`${uid}-min`} className="sr-only">
              Minimum price
            </label>
            <Input
              id={`${uid}-min`}
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="h-10 bg-background"
            />
          </div>
          <span aria-hidden="true" className="text-muted-foreground">
            to
          </span>
          <div className="flex-1">
            <label htmlFor={`${uid}-max`} className="sr-only">
              Maximum price
            </label>
            <Input
              id={`${uid}-max`}
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-10 bg-background"
            />
          </div>
        </div>
        {meta.maxPrice > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            Available: {formatBDT(meta.minPrice)} to {formatBDT(meta.maxPrice)}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className={legend}>Condition</legend>
        <div className="flex flex-col gap-2">
          {CONDITION_VALUES.map((value) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                className={checkbox}
                checked={condition.includes(value)}
                onChange={() => setCondition((list) => toggle(list, value))}
              />
              {CONDITION_LABELS[value]}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${uid}-location`} className={`${legend} block`}>
          Location
        </label>
        <select
          id={`${uid}-location`}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="">All locations</option>
          {locationOptions.map((place) => (
            <option key={place} value={place}>
              {place}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Button type="submit" disabled={pending} className="h-11">
          {pending ? "Applying..." : "Apply filters"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={clearAll}
          disabled={pending}
          className="h-11"
        >
          Clear all
        </Button>
      </div>
    </form>
  );
}
