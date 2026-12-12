import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteRemoteRecord, inBatches, pushImage, pushMeta, pushRecord } from "./cloud";

afterEach(() => vi.unstubAllGlobals());

function stubFetch(status: number) {
  const fetchMock = vi.fn(async () => new Response(null, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function stubOffline() {
  vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("offline"))));
}

describe("pushRecord", () => {
  it("reports ok, stale and failed from the status", async () => {
    stubFetch(200);
    expect(await pushRecord("days", { id: "a" })).toBe("ok");
    stubFetch(409);
    expect(await pushRecord("days", { id: "a" })).toBe("stale");
    stubFetch(500);
    expect(await pushRecord("days", { id: "a" })).toBe("failed");
  });

  it("encodes the id in the path and sends the record as JSON", async () => {
    const fetchMock = stubFetch(200);
    await pushRecord("days", { id: "a/b" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/me/days/a%2Fb");
    expect(init.method).toBe("PUT");
    expect(init.body).toBe(JSON.stringify({ id: "a/b" }));
  });

  it("returns failed instead of throwing when offline", async () => {
    stubOffline();
    expect(await pushRecord("days", { id: "a" })).toBe("failed");
  });
});

describe("deleteRemoteRecord", () => {
  it("treats ok, 404 and 409 as deleted", async () => {
    for (const status of [200, 404, 409]) {
      stubFetch(status);
      expect(await deleteRemoteRecord("days", "a", "t")).toBe(true);
    }
  });

  it("is false for other errors and when offline", async () => {
    stubFetch(500);
    expect(await deleteRemoteRecord("days", "a", "t")).toBe(false);
    stubOffline();
    expect(await deleteRemoteRecord("days", "a", "t")).toBe(false);
  });

  it("passes the timestamp encoded in the query", async () => {
    const fetchMock = stubFetch(200);
    await deleteRemoteRecord("days", "a", "2026-01-01T00:00:00Z");
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toBe("/api/me/days/a?at=2026-01-01T00%3A00%3A00Z");
  });
});

describe("pushMeta", () => {
  it("accepts a conflict as success", async () => {
    stubFetch(409);
    expect(await pushMeta("k", "u", 1)).toBe(true);
    stubFetch(500);
    expect(await pushMeta("k", "u", 1)).toBe(false);
  });
});

describe("pushImage", () => {
  it("falls back to a binary content type for an untyped blob", async () => {
    const fetchMock = stubFetch(200);
    expect(await pushImage("i", new Blob(["x"]))).toBe(true);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe("application/octet-stream");
  });
});

describe("inBatches", () => {
  it("runs every item with at most `limit` in flight", async () => {
    let running = 0;
    let peak = 0;
    const seen: number[] = [];
    await inBatches([1, 2, 3, 4, 5, 6], 2, async (n) => {
      running++;
      peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 1));
      seen.push(n);
      running--;
    });
    expect(seen.sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(peak).toBe(2);
  });

  it("keeps going when a task rejects", async () => {
    const seen: number[] = [];
    await inBatches([1, 2, 3], 1, async (n) => {
      seen.push(n);
      if (n === 1) throw new Error("boom");
    });
    expect(seen).toEqual([1, 2, 3]);
  });
});
