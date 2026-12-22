"use client";

import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { API_URL, ApiError, type ApiResponse } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const TOKEN_REFRESH_BUFFER_MS = 60_000;

let cachedToken: { value: string; expiresAt: number } | null = null;
let inflightToken: Promise<string> | null = null;

function readJwtExpiryMs(token: string): number {
  try {
    const part = token.split(".")[1];
    if (!part) return 0;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function clearCachedToken() {
  cachedToken = null;
  inflightToken = null;
}

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - TOKEN_REFRESH_BUFFER_MS) {
    return cachedToken.value;
  }

  if (inflightToken) return inflightToken;

  inflightToken = (async () => {
    try {
      const { data, error } = await authClient.token();
      if (error || !data?.token) {
        cachedToken = null;
        throw new ApiError(401, error?.message ?? "Please log in to continue");
      }
      cachedToken = {
        value: data.token,
        expiresAt: readJwtExpiryMs(data.token),
      };
      return data.token;
    } finally {
      inflightToken = null;
    }
  })();

  return inflightToken;
}

export type ApiFetchInit = Omit<RequestInit, "body"> & {
  body?: BodyInit | Record<string, unknown> | unknown[] | null;
};

function isPlainJsonBody(
  body: ApiFetchInit["body"],
): body is Record<string, unknown> | unknown[] {
  return (
    body !== null &&
    body !== undefined &&
    typeof body === "object" &&
    !(body instanceof FormData) &&
    !(body instanceof Blob) &&
    !(body instanceof URLSearchParams) &&
    !(body instanceof ArrayBuffer)
  );
}

export async function apiFetch<T>(
  path: string,
  init: ApiFetchInit = {},
): Promise<ApiResponse<T>> {
  const token = await getAccessToken();

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  let body: BodyInit | undefined;
  if (isPlainJsonBody(init.body)) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    body = JSON.stringify(init.body);
  } else if (init.body !== null && init.body !== undefined) {
    body = init.body;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "We could not reach the server. Check your connection.");
  }

  if (res.status === 401) {
    clearCachedToken();
  }

  const json = (await res.json().catch(() => null)) as
    | (ApiResponse<T> & { message?: string })
    | null;

  if (!res.ok || json?.success === false) {
    throw new ApiError(
      res.status,
      json?.message ?? `Request failed (${res.status})`,
    );
  }

  return (json ?? {
    success: true,
    message: "OK",
    data: undefined as T,
  }) as ApiResponse<T>;
}

export function useApiQuery<TData, TSelected = ApiResponse<TData>>(
  queryKey: readonly unknown[],
  path: string,
  options?: Omit<
    UseQueryOptions<ApiResponse<TData>, ApiError, TSelected>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<ApiResponse<TData>, ApiError, TSelected>({
    queryKey,
    queryFn: ({ signal }) => apiFetch<TData>(path, { signal }),
    ...options,
  });
}

export function useApiMutation<
  TData,
  TVariables = void,
  TContext = unknown,
>(
  mutationFn: (variables: TVariables) => Promise<ApiResponse<TData>>,
  options?: Omit<
    UseMutationOptions<ApiResponse<TData>, ApiError, TVariables, TContext>,
    "mutationFn"
  >,
) {
  return useMutation<ApiResponse<TData>, ApiError, TVariables, TContext>({
    mutationFn,
    ...options,
  });
}
