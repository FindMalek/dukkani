import { z } from "zod";

/**
 * Observability module - defines OpenTelemetry and logging configuration
 * Used by all apps for tracing and logging
 */
export const observabilityModule = {
  server: {
    OTEL_SERVICE_NAME: z.string().optional(),
    OTEL_SAMPLING_RATE: z.coerce.number().min(0).max(1).optional(),
    OTEL_ENABLED: z.stringbool().optional(),
    OTEL_EXPORTER_OTLP_ENDPOINT: z.url().optional(),
    OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: z.url().optional(),
    OTEL_EXPORTER_OTLP_METRICS_ENDPOINT: z.url().optional(),
    OTEL_EXPORTER_OTLP_LOGS_ENDPOINT: z.url().optional(),
    OTEL_EXPORTER_OTLP_HEADERS: z.string().optional(),
    OTEL_EXPORTER_OTLP_PROTOCOL: z.enum(["http/protobuf"]).optional(),
    OTEL_EXPORTER_OTLP_COMPRESSION: z.enum(["gzip"]).optional(),
    OBS_ENVIRONMENT: z
      .enum(["production", "staging", "preview", "development"])
      .optional(),
    GLITCHTIP_DSN: z.url().optional(),
  },
} as const;
