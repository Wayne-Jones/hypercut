import { describe, it, expect } from "vitest";
import { DefaultConfig } from "@hypercut/shared";

describe("Server", () => {
  it("should have correct default configuration", () => {
    expect(DefaultConfig.apiPort).toBe(8787);
    expect(DefaultConfig.logLevel).toBe("info");
    expect(DefaultConfig.dataDirectory).toBe("./data");
  });
});
