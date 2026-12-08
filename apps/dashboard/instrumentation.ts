import { registerTracing } from "@dukkani/tracing";
import type { Instrumentation } from "next";
import { env } from "./src/env";

export async function register() {
  const environment = env.OBS_ENVIRONMENT ?? env.NEXT_PUBLIC_NODE_ENV;
  registerTracing({
    serviceName: env.OTEL_SERVICE_NAME,
    samplingRate: env.OTEL_SAMPLING_RATE,
    enabled: env.OTEL_ENABLED,
    environment,
    otlp: {
      endpoint: env.OTEL_EXPORTER_OTLP_ENDPOINT,
      tracesEndpoint: env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
      metricsEndpoint: env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT,
      logsEndpoint: env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT,
      headers: env.OTEL_EXPORTER_OTLP_HEADERS,
      compression: env.OTEL_EXPORTER_OTLP_COMPRESSION,
    },
  });

  if (process.env.NEXT_RUNTIME === "nodejs" && env.GLITCHTIP_DSN) {
    const { startErrorReporting } = await import("@dukkani/tracing/errors");
    await startErrorReporting({ dsn: env.GLITCHTIP_DSN, environment });
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !env.GLITCHTIP_DSN) {
    return;
  }
  const { captureRequestError } = await import("@dukkani/tracing/errors");
  await captureRequestError(error, request, context);
};
