import { afterEach, describe, expect, it, vi } from "vitest";
import { albumFailure, albumJson } from "./albumHttp";

afterEach(() => vi.restoreAllMocks());

describe("albumJson", () => {
  it("returns the value of a successful result", async () => {
    const response = albumJson({ ok: true, value: { id: "a" } }, 201);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: "a" });
  });

  it("falls back to { ok: true } when there is no value", async () => {
    const response = albumJson({ ok: true, value: undefined });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("turns a failed result into its error response", async () => {
    const response = albumJson({ ok: false, status: 404, error: "Not found." });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not found." });
  });
});

describe("albumFailure", () => {
  it("logs the place under album and answers 503", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(albumFailure("list", new Error("x")).status).toBe(503);
    expect(log).toHaveBeenCalledWith("Comimo: album list failed (Error)");
  });
});
