import { test, expect } from "@playwright/test";
import { HealthResponseSchema } from "@hypercut/shared";

const WEB_URL = "http://127.0.0.1:5173";

test.describe("App Integration", () => {
  test("Health endpoint returns correct schema shape", async () => {
    const healthResponse = await fetch(`${WEB_URL}/api/health`);
    expect(healthResponse.status).toBe(200);
    const text = await healthResponse.text();
    const healthData = await HealthResponseSchema.parseAsync(JSON.parse(text));
    expect(healthData).toHaveProperty("status");
    expect(healthData).toHaveProperty("timestamp");
    expect(healthData.status).toBe("ok");
  });

  test("Shared schema is accessible", async () => {
    const healthResponse = await fetch(`${WEB_URL}/api/health`);
    const text = await healthResponse.text();
    const healthData = await HealthResponseSchema.parseAsync(JSON.parse(text));
    expect(healthData.status).toBe("ok");
  });
});
