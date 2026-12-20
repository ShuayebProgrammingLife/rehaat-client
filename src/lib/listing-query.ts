import type { Condition } from "@/lib/api";

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const CONDITION_VALUES: Condition[] = ["new", "like-new", "used", "refurbished"];
export const PAGE_SIZE = 12;

export type ListingFilters = {
  q: string;
  category: string[];
  condition: Condition[];
  location: string;
  minPrice?: number;
  maxPrice?: number;
  sort: SortValue;
  page: number;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

export const EMPTY_FILTERS: ListingFilters = {
  q: "",
  category: [],
  condition: [],
  location: "",
  sort: "newest",
  page: 1,
};

const SORT_VALUES: readonly string[] = SORT_OPTIONS.map((option) => option.value);

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function csv(value: string | string[] | undefined): string[] {
  const text = first(value);
  if (!text) return [];
  return [...new Set(text.split(",").map((part) => part.trim()).filter(Boolean))];
}

function amount(value: string | string[] | undefined): number | undefined {
  const text = first(value);
  if (!text) return undefined;
  const number = Number(text);
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : undefined;
}

// Turns whatever is in the URL into a safe, normalised filter object.
export function parseListingParams(raw: RawSearchParams): ListingFilters {
  let minPrice = amount(raw.minPrice);
  let maxPrice = amount(raw.maxPrice);
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const sort = first(raw.sort);
  const page = Number(first(raw.page));

  return {
    q: (first(raw.q) ?? "").trim().slice(0, 100),
    category: csv(raw.category),
    condition: csv(raw.condition).filter((value): value is Condition =>
      (CONDITION_VALUES as string[]).includes(value),
    ),
    location: (first(raw.location) ?? "").trim().slice(0, 80),
    minPrice,
    maxPrice,
    sort: sort && SORT_VALUES.includes(sort) ? (sort as SortValue) : "newest",
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

function serialize(filters: ListingFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category.length) params.set("category", filters.category.join(","));
  if (filters.condition.length) params.set("condition", filters.condition.join(","));
  if (filters.location) params.set("location", filters.location);
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params;
}

// Browser URL for the Browse page. Default values are left out to keep the URL short.
export function listingsHref(filters: Partial<ListingFilters> = {}): string {
  const query = serialize({ ...EMPTY_FILTERS, ...filters }).toString();
  return query ? `/listings?${query}` : "/listings";
}

// Query string sent to the Express API.
export function toApiQuery(filters: ListingFilters): string {
  const params = serialize(filters);
  params.set("sort", filters.sort);
  params.set("page", String(filters.page));
  params.set("limit", String(PAGE_SIZE));
  return params.toString();
}

export function hasActiveFilters(filters: ListingFilters): boolean {
  return Boolean(
    filters.q ||
    filters.category.length ||
    filters.condition.length ||
    filters.location ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined,
  );
}

export function activeFilterCount(filters: ListingFilters): number {
  return (
    filters.category.length +
    filters.condition.length +
    (filters.location ? 1 : 0) +
    (filters.minPrice !== undefined || filters.maxPrice !== undefined ? 1 : 0)
  );
}

// Browser URL for a category page. Only sort and page apply there.
export function categoryHref(slug: string, options: { sort?: SortValue; page?: number } = {}): string {
  const params = new URLSearchParams();
  if (options.sort && options.sort !== "newest") params.set("sort", options.sort);
  if (options.page && options.page > 1) params.set("page", String(options.page));
  const query = params.toString();
  return `/categories/${slug}${query ? `?${query}` : ""}`;
}