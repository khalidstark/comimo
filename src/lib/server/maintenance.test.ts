import { afterEach, describe, expect, it, vi } from "vitest";
import { maintenanceAuthorized } from "./maintenance";

const SECRET = "s".repeat(32);

function request(authorization?: string): Request {
  return new Request("https://example.test/api/maintenance/costs", {
    headers: authorization ? { authorization } : {},
  });
}

afterEach(() => vi.unstubAllEnvs());

describe("maintenanceAuthorized", () => {
  it("is null when no secret is configured", () => {
    vi.stubEnv("COMIMO_MAINTENANCE_SECRET", "");
    expect(maintenanceAuthorized(request(`Bearer ${SECRET}`))).toBeNull();
  });

  it("is null when the secret is shorter than 32 characters", () => {
    vi.stubEnv("COMIMO_MAINTENANCE_SECRET", "short-secret");
    expect(maintenanceAuthorized(request("Bearer short-secret"))).toBeNull();
  });

  it("accepts the right bearer token, in any case of the scheme", () => {
    vi.stubEnv("COMIMO_MAINTENANCE_SECRET", SECRET);
    expect(maintenanceAuthorized(request(`Bearer ${SECRET}`))).toBe(true);
    expect(maintenanceAuthorized(request(`bearer ${SECRET}`))).toBe(true);
  });

  it("refuses a wrong token or a missing header", () => {
    vi.stubEnv("COMIMO_MAINTENANCE_SECRET", SECRET);
    expect(maintenanceAuthorized(request(`Bearer ${"x".repeat(32)}`))).toBe(false);
    expect(maintenanceAuthorized(request())).toBe(false);
  });
});
