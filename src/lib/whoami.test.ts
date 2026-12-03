import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const KEY = "a".repeat(32);

function stubStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  return store;
}

describe("remembered account key", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it("round-trips a key and forgets it on null", async () => {
    stubStorage();
    const { rememberCacheKey, rememberedCacheKey } = await import("./whoami");
    expect(rememberedCacheKey()).toBeNull();
    rememberCacheKey(KEY);
    expect(rememberedCacheKey()).toBe(KEY);
    rememberCacheKey(null);
    expect(rememberedCacheKey()).toBeNull();
  });

  it("ignores a stored value that is not a 32-character hex key", async () => {
    stubStorage({ "comimo-last-account": "not-a-key" });
    const { rememberedCacheKey } = await import("./whoami");
    expect(rememberedCacheKey()).toBeNull();
  });

  it("copes with storage that throws", async () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    });
    const { rememberCacheKey, rememberedCacheKey } = await import("./whoami");
    expect(rememberedCacheKey()).toBeNull();
    expect(() => rememberCacheKey(KEY)).not.toThrow();
    expect(() => rememberCacheKey(null)).not.toThrow();
  });
});

describe("whoAmI", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("window", {});
  });
  afterEach(() => vi.unstubAllGlobals());

  function stubFetch(body: unknown) {
    const fetchMock = vi.fn(async () => ({ json: async () => body }));
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  }

  it("returns the account and asks only once", async () => {
    const fetchMock = stubFetch({ user: { name: "Nour", cacheKey: KEY } });
    const { whoAmI } = await import("./whoami");
    expect(await whoAmI()).toEqual({ name: "Nour", cacheKey: KEY });
    expect(await whoAmI()).toEqual({ name: "Nour", cacheKey: KEY });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns null when signed out or when the cache key is malformed", async () => {
    stubFetch({ user: null });
    const first = await import("./whoami");
    expect(await first.whoAmI()).toBeNull();

    vi.resetModules();
    stubFetch({ user: { name: "Nour", cacheKey: "short" } });
    const second = await import("./whoami");
    expect(await second.whoAmI()).toBeNull();
  });

  it("asks again after a failed request", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ json: async () => ({ user: null }) });
    vi.stubGlobal("fetch", fetchMock);
    const { whoAmI } = await import("./whoami");
    await expect(whoAmI()).rejects.toThrow("offline");
    expect(await whoAmI()).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
