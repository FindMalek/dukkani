let sentry: typeof import("@sentry/node") | null = null;

export async function startErrorReporting(options: {
  dsn: string;
  environment?: string;
}): Promise<void> {
  if (sentry) {
    return;
  }
  const client = await import("@sentry/node");
  client.init({
    dsn: options.dsn,
    environment: options.environment,
    // Errors only; traces go through the OTel SDK in ./sdk.
    skipOpenTelemetrySetup: true,
    sendDefaultPii: false,
    beforeBreadcrumb: (breadcrumb) =>
      breadcrumb.category === "console" ? null : breadcrumb,
  });
  sentry = client;
}

export async function captureRequestError(
  error: unknown,
  request: { method: string; path: string },
  context: { routePath: string; routeType: string; routerKind: string },
): Promise<void> {
  const client = sentry;
  if (!client) {
    return;
  }
  client.withScope((scope) => {
    scope.setTag("route", context.routePath);
    scope.setTag("route_type", context.routeType);
    scope.setTag("router", context.routerKind);
    // Query strings can carry tokens; keep the path only.
    scope.setContext("request", {
      method: request.method,
      path: request.path.split("?")[0],
    });
    if (typeof error === "object" && error && "digest" in error) {
      scope.setTag("digest", String(error.digest));
    }
    client.captureException(error);
  });
  await client.flush(2000);
}
