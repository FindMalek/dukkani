import { apiEnv } from "@dukkani/env";
import { registerTracing } from "@dukkani/tracing";
import type { Instrumentation } from "next";

export async function register() {
  const environment = apiEnv.OBS_ENVIRONMENT ?? apiEnv.NEXT_PUBLIC_NODE_ENV;
  registerTracing({
    serviceName: apiEnv.OTEL_SERVICE_NAME,
    samplingRate: apiEnv.OTEL_SAMPLING_RATE,
    enabled: apiEnv.OTEL_ENABLED,
    environment,
    useSimpleSpanProcessor: !!process.env.VERCEL,
    otlp: {
      endpoint: apiEnv.OTEL_EXPORTER_OTLP_ENDPOINT,
      tracesEndpoint: apiEnv.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
      metricsEndpoint: apiEnv.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT,
      logsEndpoint: apiEnv.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT,
      headers: apiEnv.OTEL_EXPORTER_OTLP_HEADERS,
      compression: apiEnv.OTEL_EXPORTER_OTLP_COMPRESSION,
    },
  });

  if (process.env.NEXT_RUNTIME === "nodejs" && apiEnv.GLITCHTIP_DSN) {
    const { startErrorReporting } = await import("@dukkani/tracing/errors");
    await startErrorReporting({ dsn: apiEnv.GLITCHTIP_DSN, environment });
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !apiEnv.GLITCHTIP_DSN) {
    return;
  }
  const { captureRequestError } = await import("@dukkani/tracing/errors");
  await captureRequestError(error, request, context);
};
