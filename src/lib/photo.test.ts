import { afterEach, describe, expect, it, vi } from "vitest";
import { PhotoError, describePhoto, preparePhoto } from "./photo";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("preparePhoto", () => {
  it("refuses a file over 30 MB before reading it", async () => {
    const huge = { size: 31 * 1024 * 1024 } as File;
    await expect(preparePhoto(huge)).rejects.toThrow("under 30 MB");
  });

  it("refuses a file that is not a JPEG, PNG or WebP, whatever its name", async () => {
    const file = new File([new Uint8Array(32)], "photo.jpg", { type: "image/jpeg" });
    await expect(preparePhoto(file)).rejects.toBeInstanceOf(PhotoError);
    await expect(preparePhoto(file)).rejects.toThrow("JPEG, PNG or WebP");
  });

  it("says so when a supported file can't be decoded", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn(async () => Promise.reject(new Error("bad"))));
    const jpegHead = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const file = new File([jpegHead], "photo.jpg");
    await expect(preparePhoto(file)).rejects.toThrow("couldn't be opened");
  });
});

describe("describePhoto", () => {
  const photo = new Blob(["x"], { type: "image/jpeg" });

  it("returns the look and crop and sends the photo with consent", async () => {
    const crop = { mime: "image/jpeg", data: "abc" };
    const fetchMock = vi.fn(async () => Response.json({ look: "short hair", crop }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(describePhoto(photo)).resolves.toEqual({ look: "short hair", crop });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/character/photo");
    expect(init.method).toBe("POST");
    expect((init.body as FormData).get("consent")).toBe("yes");
  });

  it("uses the server's error message when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "No face found." }, { status: 422 })));
    await expect(describePhoto(photo)).rejects.toThrow("No face found.");
  });

  it("falls back to the status when the body is not JSON", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("oops", { status: 500 })));
    await expect(describePhoto(photo)).rejects.toThrow("(500)");
  });

  it("reports a network failure as a PhotoError", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("offline"))));
    await expect(describePhoto(photo)).rejects.toThrow("Couldn't reach Comimo");
  });

  it("rethrows the original error when the request was aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    const abort = new DOMException("aborted", "AbortError");
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(abort)));
    await expect(describePhoto(photo, controller.signal)).rejects.toBe(abort);
  });
});
