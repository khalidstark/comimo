import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { art, artAt, type ArtAsset, type ArtPath } from "./manifest";

function allAssets(): [string, ArtAsset][] {
  const out: [string, ArtAsset][] = [];
  for (const [group, slots] of Object.entries(art)) {
    for (const [key, asset] of Object.entries(slots as Record<string, ArtAsset>)) {
      out.push([`${group}.${key}`, asset]);
    }
  }
  return out;
}

describe("art manifest", () => {
  it("points every slot at a file that exists in public/", () => {
    const missing = allAssets()
      .filter(([, a]) => !existsSync(join(process.cwd(), "public", a.src)))
      .map(([path]) => path);
    expect(missing).toEqual([]);
  });

  it("gives every slot a positive size", () => {
    for (const [path, a] of allAssets()) {
      expect(a.width, path).toBeGreaterThan(0);
      expect(a.height, path).toBeGreaterThan(0);
    }
  });

  it("marks placeholder slots by their folder", () => {
    for (const [path, a] of allAssets()) {
      expect(a.src.startsWith("/art/placeholder/"), path).toBe(a.placeholder);
    }
  });

  it("artAt looks up the asset behind a group.key path", () => {
    expect(artAt("brand.mascot")).toBe(art.brand.mascot);
    expect(artAt("how.talk" as ArtPath)).toBe(art.how.talk);
  });
});
