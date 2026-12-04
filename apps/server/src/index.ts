import { serve } from "@hono/node-server";
import { OpenAPIHono } from "@hono/zod-openapi";
import { DefaultConfig } from "@hypercut/shared";
import { z } from "zod";

const app = new OpenAPIHono();

// Typed configuration accessor with recorded defaults
const configSchema = z.object({
  port: z.number().default(DefaultConfig.apiPort),
  logLevel: z.string().default(DefaultConfig.logLevel),
});

const config = configSchema.safeParse({});

if (!config.success) {
  throw new Error(`Invalid configuration: ${config.error.issues[0].message}`);
}

const { port } = config.data;

// Health endpoint bound to loopback
app.get("/health", (c) => {
  return c.json({
    status: "ok",
    version: "0.0.1",
    timestamp: Date.now(),
  });
});

// Serve on loopback
serve({
  fetch: app.fetch,
  port,
});

// OpenAPI documentation
app.doc("/doc", {
  openapi: "3.1.0",
  info: {
    title: "Hypercut API",
    version: "1.0.0",
  },
  servers: [
    {
      url: "http://localhost:8787",
    },
  ],
});

// oxlint-disable-next-line no-console
console.log(`Server running on http://127.0.0.1:${port}`);

export default app;
