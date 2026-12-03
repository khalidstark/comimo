import { afterEach, describe, expect, it, vi } from "vitest";
import { readAuthBody } from "./authHttp";

afterEach(() => vi.unstubAllEnvs());

function post(body: string, headers: Record<string, string> = {}): Request {
  return new Request("https://comimo.test/api/auth/signin", {
    method: "POST",
    headers: { host: "comimo.test", origin: "https://comimo.test", "content-type": "application/json", "content-length": String(new TextEncoder().encode(body).length), ...headers },
    body,
  });
}

describe("readAuthBody", () => {
  it("returns the fields of a small JSON object", async () => {
    const result = await readAuthBody(post(JSON.stringify({ email: "a@b.co", password: "x" })));
    expect(result).toEqual({ ok: true, body: { email: "a@b.co", password: "x" } });
  });

  it("refuses a request from another site", async () => {
    const result = await readAuthBody(post("{}", { origin: "https://evil.test" }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(403);
  });

  it("refuses JSON that is not an object", async () => {
    for (const body of ["[]", "null", '"text"', "5"]) {
      const result = await readAuthBody(post(body));
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.response.status).toBe(400);
    }
  });

  it("fails closed in production without a trusted client IP source", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("COMIMO_TRUSTED_IP_HEADER", "");
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await readAuthBody(post("{}"));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(503);
    spy.mockRestore();
  });
});
