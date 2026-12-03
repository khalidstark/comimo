import { describe, expect, it } from "vitest";
import { ART_STYLES, ART_STYLE_IDS, DEFAULT_ART_STYLE, artStyleOf, isArtStyleId } from "./artStyles";

describe("isArtStyleId", () => {
  it("accepts every known style id", () => {
    for (const id of ART_STYLE_IDS) expect(isArtStyleId(id)).toBe(true);
  });

  it("rejects unknown strings and non-strings", () => {
    expect(isArtStyleId("watercolour")).toBe(false);
    expect(isArtStyleId("")).toBe(false);
    expect(isArtStyleId(undefined)).toBe(false);
    expect(isArtStyleId(null)).toBe(false);
    expect(isArtStyleId(3)).toBe(false);
  });
});

describe("artStyleOf", () => {
  it("keeps a known style", () => {
    expect(artStyleOf("painterly")).toBe("painterly");
  });

  it("falls back to the default for anything missing or unknown", () => {
    expect(artStyleOf(undefined)).toBe(DEFAULT_ART_STYLE);
    expect(artStyleOf("nope")).toBe(DEFAULT_ART_STYLE);
  });
});

describe("ART_STYLES", () => {
  it("has an entry for every id, keyed by its own id", () => {
    for (const id of ART_STYLE_IDS) expect(ART_STYLES[id].id).toBe(id);
  });
});
