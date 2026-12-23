export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001").replace(/\/$/, "");

export type Condition = "new" | "like-new" | "used" | "refurbished";

export type PageMeta = { page: number; limit: number; total: number; totalPages: number };

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: PageMeta & Record<string, unknown>;
};

export type ListingCardData = {
  _id: string;
  title: string;
  shortDescription: string;
  price: number;
  condition: Condition;
  location: string;
  images: string[];
  views: number;
  isFeatured: boolean;
  createdAt: string;
  category?: { _id: string; name: string; slug: string };
};

export type CategoryData = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  listingCount: number;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiGet<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, body?.message ?? `Request failed (${res.status})`);
  }
  return body as ApiResponse<T>;
}

export type HealthResponse = {
  success: boolean;
  message: string;
  data: { service: string; database: string; time?: string };
};

export async function getHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_URL}/api/v1/health`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API responded with ${res.status}`);
  return res.json();
}

export type ListingFilterMeta = {
  minPrice: number;
  maxPrice: number;
  locations: string[];
  conditions: Condition[];
};

export type ListingDetail = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: Condition;
  location: string;
  sellerId: string;
  status: "approved" | "sold";
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  category: { _id: string; name: string; slug: string } | null;
  seller: {
    _id: string;
    name: string;
    image?: string | null;
    businessName?: string | null;
    sellerStatus?: string | null;
    createdAt?: string;
    rating?: { average: number; count: number };
  } | null;
};

export type CategoryDoc = Omit<CategoryData, "listingCount">;