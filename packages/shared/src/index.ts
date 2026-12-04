import { z } from "zod";

// Health response schema
export const HealthResponseSchema = z.object({
  status: z.string(),
  version: z.string(),
  timestamp: z.number(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

// Marker payload schema
export const MarkerPayloadSchema = z.object({
  marker: z.string(),
  metadata: z.record(z.string(), z.any()),
});

export type MarkerPayload = z.infer<typeof MarkerPayloadSchema>;

// Default configuration
export const DefaultConfig = {
  apiPort: 8787,
  logLevel: "info",
  dataDirectory: "./data",
};

export function getConfig(): typeof DefaultConfig {
  return { ...DefaultConfig };
}
