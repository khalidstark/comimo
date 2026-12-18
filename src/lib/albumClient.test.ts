import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./store", () => ({ getAlbumId: vi.fn(), setAlbumId: vi.fn() }));

import { albumApi, albumUrl, photoSrc } from "./albumClient";

function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("albumApi", () => {
  it("returns the parsed body on success", async () => {
    stubFetch(Response.json({ id: "a1", dayId: "d1", title: "T", link: null, photos: [] }));
    const answer = await albumApi.get("a1");
    expect(answer).toEqual({ ok: true, value: { id: "a1", dayId: "d1", title: "T", link: null, photos: [] } });
  });

  it("uses the server's error message on a failed response", async () => {
    stubFetch(Response.json({ error: "No such album." }, { status: 404 }));
    expect(await albumApi.get("a1")).toEqual({ ok: false, status: 404, error: "No such album." });
  });

  it("falls back to a plain message when the error body is not JSON", async () => {
    stubFetch(new Response("oops", { status: 500 }));
    expect(await albumApi.get("a1")).toEqual({ ok: false, status: 500, error: "Something went wrong. Try again." });
  });

  it("reports status 0 when the network fails", async () => {
    stubFetch(new Error("offline"));
    const answer = await albumApi.get("a1");
    expect(answer.ok).toBe(false);
    if (!answer.ok) expect(answer.status).toBe(0);
  });

  it("reads a 204 for a day without an album as not found", async () => {
    stubFetch(new Response(null, { status: 204 }));
    expect(await albumApi.forDay("d1")).toEqual({ ok: false, status: 404, error: "This day has no album yet." });
  });

  it("encodes ids in the request path", async () => {
    const fetchMock = stubFetch(Response.json({ ok: true }));
    await albumApi.remove("a/b c");
    expect(fetchMock.mock.calls[0]).toEqual(["/api/album/a%2Fb%20c", expect.objectContaining({ method: "DELETE" })]);
  });

  it("sends create as a JSON POST", async () => {
    const fetchMock = stubFetch(Response.json({ id: "a1" }));
    await albumApi.create("d1", "Trip");
    const [path, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(path).toBe("/api/album");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({ dayId: "d1", title: "Trip" });
  });
});

describe("photoSrc", () => {
  it("builds an encoded photo path", () => {
    expect(photoSrc("a 1", "p/2")).toBe("/api/album/a%201/photos/p%2F2");
  });
});

describe("albumUrl", () => {
  it("uses NEXT_PUBLIC_SITE_URL without trailing slashes", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://comimo.example///");
    expect(albumUrl("abc")).toBe("https://comimo.example/album/abc");
  });

  it("ignores a site URL that is not http(s)", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "comimo.example");
    vi.stubGlobal("window", { location: { origin: "https://here.test" } });
    expect(albumUrl("abc")).toBe("https://here.test/album/abc");
  });
});
