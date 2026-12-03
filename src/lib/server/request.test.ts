import { afterEach, describe, expect, it, vi } from "vitest";
import { hashTag, identifierSalt } from "./request";

afterEach(() => vi.unstubAllEnvs());

describe("identifierSalt", () => {
  it("uses COMIMO_GUARD_SALT when set", () => {
    vi.stubEnv("COMIMO_GUARD_SALT", "prod-salt");
    expect(identifierSalt()).toBe("prod-salt");
  });

  it("falls back to the development salt when unset or empty", () => {
    vi.stubEnv("COMIMO_GUARD_SALT", "");
    expect(identifierSalt()).toBe("comimo-dev-salt");
  });
});

describe("hashTag", () => {
  it("is a stable 32-character hex tag", () => {
    const tag = hashTag("ip", "203.0.113.7");
    expect(tag).toMatch(/^[0-9a-f]{32}$/);
    expect(hashTag("ip", "203.0.113.7")).toBe(tag);
  });

  it("differs by kind, value and salt, and never contains the value", () => {
    const base = hashTag("ip", "203.0.113.7");
    expect(hashTag("email", "203.0.113.7")).not.toBe(base);
    expect(hashTag("ip", "203.0.113.8")).not.toBe(base);
    vi.stubEnv("COMIMO_GUARD_SALT", "other-salt");
    expect(hashTag("ip", "203.0.113.7")).not.toBe(base);
    expect(base).not.toContain("203");
  });
});
