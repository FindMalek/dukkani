import type { Breadcrumb, ErrorEvent } from "@sentry/browser";

function withoutQuery(url: string) {
  return url.split(/[?#]/)[0] ?? url;
}

// Queries and hashes can carry tokens or search text, so only paths leave the browser.
function scrubEvent(event: ErrorEvent) {
  const request = event.request;
  if (request?.url) request.url = withoutQuery(request.url);
  if (request?.headers?.Referer) {
    request.headers.Referer = withoutQuery(request.headers.Referer);
  }
  if (request) delete request.query_string;
  return event;
}

function scrubBreadcrumb(breadcrumb: Breadcrumb) {
  if (breadcrumb.category === "console") return null;
  const data = breadcrumb.data;
  for (const key of ["from", "to", "url"]) {
    const value = data?.[key];
    if (data && typeof value === "string") data[key] = withoutQuery(value);
  }
  return breadcrumb;
}

function browserEnvironment() {
  const { hostname } = window.location;
  if (hostname === "localhost") return "development";
  if (hostname.includes(".preview.")) return "preview";
  if (hostname.startsWith("staging.") || hostname.includes(".staging."))
    return "staging";
  return "production";
}

async function startGlitchtip(dsn: string) {
  // A named import keeps the lazy chunk to the core SDK.
  const { init } = await import("@sentry/browser");
  init({
    dsn,
    environment: browserEnvironment(),
    tracesSampleRate: 0,
    ignoreErrors: [/ResizeObserver loop/, /extension:\/\//],
    beforeSend: scrubEvent,
    beforeBreadcrumb: scrubBreadcrumb,
  });
}

// Loads the SDK once the page is idle so it never competes with first paint.
export function startGlitchtipWhenIdle(dsn: string | undefined) {
  if (!dsn || typeof window === "undefined") return;
  const start = () => void startGlitchtip(dsn);
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 4000 });
  } else {
    setTimeout(start, 2000);
  }
}
