import { serve } from "@hono/node-server";
import { OpenAPIHono } from "@hono/zod-openapi";
import { DefaultConfig } from "@hypercut/shared";

const app = new OpenAPIHono();

// Health endpoint bound to loopback
app.get("/health", (c) => {
  return c.json({
    status: "ok",
    version: "0.0.1",
    timestamp: Date.now(),
  });
});

// Serve on loopback
const port = DefaultConfig.apiPort;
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

console.log(`Server running on http://127.0.0.1:${port}`);

export default app;
