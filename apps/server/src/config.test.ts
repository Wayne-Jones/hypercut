import { describe, it, expect } from "vitest";
import { DefaultConfig } from "@hypercut/shared";
import { z } from "zod";

describe("Server Configuration", () => {
  it("should return default values when no config is provided", () => {
    const configSchema = z.object({
      port: z.number().default(DefaultConfig.apiPort),
      logLevel: z.string().default(DefaultConfig.logLevel),
    });

    const result = configSchema.safeParse({});
    expect(result.success).toBe(true);
    const { port, logLevel } = result.data!;
    expect(port).toBe(DefaultConfig.apiPort);
    expect(logLevel).toBe(DefaultConfig.logLevel);
  });

  it("should accept valid custom values", () => {
    const configSchema = z.object({
      port: z.number().default(DefaultConfig.apiPort),
      logLevel: z.string().default(DefaultConfig.logLevel),
    });

    const result = configSchema.safeParse({ port: 3000, logLevel: "debug" });
    expect(result.success).toBe(true);
    const { port: p, logLevel: l } = result.data!;
    expect(p).toBe(3000);
    expect(l).toBe("debug");
  });

  it("should reject invalid port", () => {
    const configSchema = z.object({
      port: z.number().default(DefaultConfig.apiPort),
      logLevel: z.string().default(DefaultConfig.logLevel),
    });

    const result = configSchema.safeParse({ port: "invalid", logLevel: "info" });
    expect(result.success).toBe(false);
    const error = result.error!.issues[0];
    expect(error.message).toBe("Invalid input: expected number, received string");
  });

  it("should reject invalid log level", () => {
    const configSchema = z.object({
      port: z.number().default(DefaultConfig.apiPort),
      logLevel: z.string().default(DefaultConfig.logLevel),
    });

    const result = configSchema.safeParse({ port: DefaultConfig.apiPort, logLevel: 123 });
    expect(result.success).toBe(false);
    const error = result.error!.issues[0];
    expect(error.message).toBe("Invalid input: expected string, received number");
  });
});
