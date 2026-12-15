import { beforeEach, describe, expect, it, vi } from "vitest";

const meta = new Map<string, unknown>();

vi.mock("../store", () => ({
  getMeta: vi.fn(async (key: string) => meta.get(key)),
  setMeta: vi.fn(async (key: string, value: unknown) => {
    meta.set(key, value);
  }),
  getImage: vi.fn(),
  putImage: vi.fn(),
}));

import { getStoredCover } from "./coverStore";

beforeEach(() => meta.clear());

describe("getStoredCover", () => {
  it("returns null when no cover was kept for the month", async () => {
    expect(await getStoredCover("2026-03")).toBeNull();
  });

  it("returns the stored cover for that month only", async () => {
    const cover = { imageId: "cover-2026-03-x", tagline: "Tea!", drawnAt: "2026-03-31T10:00:00.000Z" };
    meta.set("cover:2026-03", JSON.stringify(cover));
    expect(await getStoredCover("2026-03")).toEqual(cover);
    expect(await getStoredCover("2026-04")).toBeNull();
  });

  it("ignores values that are not strings", async () => {
    meta.set("cover:2026-03", { imageId: "a", tagline: "b", drawnAt: "c" });
    expect(await getStoredCover("2026-03")).toBeNull();
  });

  it("ignores broken JSON", async () => {
    meta.set("cover:2026-03", "{not json");
    expect(await getStoredCover("2026-03")).toBeNull();
  });

  it("ignores covers missing a field", async () => {
    meta.set("cover:2026-03", JSON.stringify({ imageId: "a", tagline: "b" }));
    expect(await getStoredCover("2026-03")).toBeNull();
    meta.set("cover:2026-03", JSON.stringify({ imageId: 1, tagline: "b", drawnAt: "c" }));
    expect(await getStoredCover("2026-03")).toBeNull();
  });
});
