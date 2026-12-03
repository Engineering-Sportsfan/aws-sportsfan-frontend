/**
 * Resolves a direct URL to the backend Amplify/API origin for public,
 * unauthenticated GET requests so the browser bypasses Frontend SSR proxies.
 * Safely falls back to the relative path if no valid backend origin is configured.
 */
export function getDirectBackendUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (typeof window === "undefined") {
    return normalizedPath;
  }

  const rawBase =
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    process.env.NEXT_PUBLIC_ADMIN_URL ||
    "";
  const base = rawBase.trim().replace(/\/$/, "");
  if (!base) {
    return normalizedPath;
  }

  const isLocalTarget = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(base);
  const isLocalBrowser = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  if (isLocalTarget && !isLocalBrowser) {
    return normalizedPath;
  }

  return `${base}${normalizedPath}`;
}
