import { afterEach, describe, expect, it, vi } from "vitest";
import { samCheckEnabled } from "./consistency";

describe("samCheckEnabled", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is on when the variable is not set", () => {
    vi.stubEnv("COMIMO_SAM_CHECK", undefined);
    expect(samCheckEnabled()).toBe(true);
  });

  it.each(["0", "off", "false", " OFF ", "False"])("is off for %j", (value) => {
    vi.stubEnv("COMIMO_SAM_CHECK", value);
    expect(samCheckEnabled()).toBe(false);
  });

  it.each(["1", "on", "true", ""])("stays on for %j", (value) => {
    vi.stubEnv("COMIMO_SAM_CHECK", value);
    expect(samCheckEnabled()).toBe(true);
  });
});
