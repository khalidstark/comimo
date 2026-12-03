import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonNoStore, libraryError, logLibraryError } from "./libraryHttp";

afterEach(() => vi.restoreAllMocks());

describe("jsonNoStore", () => {
  it("answers with the status, the body and a no-store header", async () => {
    const response = jsonNoStore({ ok: true }, 201);
    expect(response.status).toBe(201);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ ok: true });
  });

  it("keeps extra headers next to the no-store one", () => {
    const response = jsonNoStore({}, 200, { "X-Test": "1" });
    expect(response.headers.get("X-Test")).toBe("1");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });
});

describe("libraryError", () => {
  it("returns the error and status", async () => {
    const response = libraryError({ ok: false, status: 404, error: "Not found." });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not found." });
    expect(response.headers.get("Retry-After")).toBeNull();
  });

  it("includes the current version of a conflicting record", async () => {
    const response = libraryError({ ok: false, status: 409, error: "Changed.", current: "{}" });
    expect(await response.json()).toEqual({ error: "Changed.", current: "{}" });
  });

  it("sets Retry-After and never below one second", () => {
    const slow = libraryError({ ok: false, status: 429, error: "Slow down.", retryAfterSec: 30 });
    expect(slow.headers.get("Retry-After")).toBe("30");
    const tiny = libraryError({ ok: false, status: 429, error: "Slow down.", retryAfterSec: 0.2 });
    expect(tiny.headers.get("Retry-After")).toBe("1");
  });
});

describe("logLibraryError", () => {
  it("answers 503 and logs only the error's name", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = logLibraryError("day save", new TypeError("secret detail"));
    expect(response.status).toBe(503);
    expect((await response.json()).error).toContain("can't reach your comic book");
    expect(log).toHaveBeenCalledWith("Comimo: day save failed (TypeError)");
  });

  it("logs unknown for a thrown non-error", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    logLibraryError("day read", "oops");
    expect(log).toHaveBeenCalledWith("Comimo: day read failed (unknown)");
  });
});
