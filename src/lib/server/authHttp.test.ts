import { afterEach, describe, expect, it, vi } from "vitest";
import { authError, authJson, logStoreError, storeDown } from "./authHttp";

afterEach(() => vi.restoreAllMocks());

describe("authJson", () => {
  it("answers with the status, the body and a no-store header", async () => {
    const response = authJson({ ok: true }, 201);
    expect(response.status).toBe(201);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ ok: true });
  });

  it("defaults to 200 and keeps extra headers", () => {
    const response = authJson({}, undefined, { "X-Test": "1" });
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Test")).toBe("1");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});

describe("authError", () => {
  it("sends only the message when there is no field", async () => {
    const response = authError(400, "Nope");
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Nope" });
    expect(response.headers.get("Retry-After")).toBeNull();
  });

  it("names the field the message is about", async () => {
    const response = authError(422, "Bad email", { field: "email" });
    expect(await response.json()).toEqual({ error: "Bad email", field: "email" });
  });

  it("sets Retry-After when told to wait", () => {
    expect(authError(429, "Slow down", { retryAfterSec: 30 }).headers.get("Retry-After")).toBe("30");
  });
});

describe("storeDown", () => {
  it("is a 503 with a plain message", async () => {
    const response = storeDown();
    expect(response.status).toBe(503);
    expect((await response.json()).error).toMatch(/account store/);
  });
});

describe("logStoreError", () => {
  it("logs the error kind and where, never its message", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logStoreError("sign-in", new TypeError("secret@example.com"));
    expect(spy).toHaveBeenCalledWith("Comimo: sign-in failed (TypeError)");
  });

  it("says unknown for a thrown non-error", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logStoreError("sign-up", "boom");
    expect(spy).toHaveBeenCalledWith("Comimo: sign-up failed (unknown)");
  });
});
