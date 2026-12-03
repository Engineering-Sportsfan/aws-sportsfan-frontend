/**
 * Base API client for all backend requests.
 *
 * Usage:
 *   import { api } from "@/services/api";
 *   const data = await api.get("/athletes");
 *   const result = await api.post("/auth/login", { email, password });
 */

import { getDirectBackendUrl } from "@/lib/backendUrl";

const BASE_URL =
  typeof window !== "undefined"
    ? "/api/v2"
    : `${
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        process.env.NEXT_PUBLIC_ADMIN_URL ||
        "https://sportsfan360.vercel.app"
      }/api/v2`;

function isPublicV2ReadEndpoint(endpoint: string): boolean {
  return (
    endpoint.startsWith("/athletes") ||
    endpoint.startsWith("/articles") ||
    endpoint.startsWith("/playbook") ||
    endpoint.startsWith("/records") ||
    endpoint.startsWith("/store/products") ||
    endpoint.startsWith("/products")
  );
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const method = (rest.method || "GET").toUpperCase();
  const url =
    typeof window !== "undefined" && method === "GET" && isPublicV2ReadEndpoint(endpoint)
      ? getDirectBackendUrl(`/api/v2${endpoint}`)
      : `${BASE_URL}${endpoint}`;

  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      // Auth token will be injected here once auth is wired up
      // Authorization: `Bearer ${getToken()}`,
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(errorData?.error ?? errorData?.message ?? `HTTP ${res.status}`);
  }

  // Handle 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { method: "GET", ...options }),

  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { method: "POST", body, ...options }),

  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { method: "PUT", body, ...options }),

  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { method: "PATCH", body, ...options }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { method: "DELETE", ...options }),
};
