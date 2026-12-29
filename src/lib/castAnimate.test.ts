import { describe, expect, it, vi } from "vitest";
import type { Character, ReferenceSheet, SpriteSheet } from "./types";

vi.mock("./store", () => ({
  listCast: async () => [],
  getMeta: async () => undefined,
  setMeta: async () => true,
  isSynced: async () => true,
  saveCharacter: async () => true,
  deleteCharacter: async () => true,
  getCharacter: async () => undefined,
  getImage: async () => undefined,
  putImage: async () => true,
  newId: () => "new-id",
}));
vi.mock("./whoami", () => ({ whoAmI: async () => ({ name: "Salma Adel", cacheKey: "0".repeat(32) }) }));

const { canAnimate, OTHER_ROLE_OPTIONS, ROLE_OPTIONS, spriteSheetFor } = await import("./cast");

const sprite = {} as SpriteSheet;
const drawn = (id: string, sheetToken?: string): ReferenceSheet => ({ image: { kind: "blob", id }, ...(sheetToken ? { sheetToken } : {}) });
const person = (overrides: Partial<Character>): Character =>
  ({ id: "c1", name: "Nour", starter: false, spriteSheet: null, ...overrides }) as unknown as Character;

describe("spriteSheetFor", () => {
  it("returns the character's own sprite", () => {
    expect(spriteSheetFor(person({ spriteSheet: sprite }))).toBe(sprite);
  });

  it("is null for a drawn character with no sprite", () => {
    expect(spriteSheetFor(person({}))).toBeNull();
  });

  it("is null for a starter whose id isn't in the shipped cast", () => {
    expect(spriteSheetFor(person({ id: "not-a-starter", starter: true }))).toBeNull();
  });
});

describe("canAnimate", () => {
  it("is true for a signed blob sheet and no sprite", () => {
    expect(canAnimate(person({ referenceSheets: { zine: drawn("s1", "tok") } }))).toBe(true);
  });

  it("uses the painterly sheet when the zine one can't be animated", () => {
    const character = person({ referenceSheets: { zine: drawn("s1"), painterly: drawn("s2", "tok") } });
    expect(canAnimate(character)).toBe(true);
  });

  it("is false when the sheet has no server signature", () => {
    expect(canAnimate(person({ referenceSheets: { zine: drawn("s1") } }))).toBe(false);
  });

  it("is false for a sheet that isn't a stored blob", () => {
    const art = { image: { kind: "art", path: "x" }, sheetToken: "tok" } as unknown as ReferenceSheet;
    expect(canAnimate(person({ referenceSheets: { zine: art } }))).toBe(false);
  });

  it("is false when there are no sheets", () => {
    expect(canAnimate(person({}))).toBe(false);
  });

  it("is false once the character already has a sprite", () => {
    expect(canAnimate(person({ spriteSheet: sprite, referenceSheets: { zine: drawn("s1", "tok") } }))).toBe(false);
  });
});

describe("role options", () => {
  it("lists each role once", () => {
    const values = ROLE_OPTIONS.map((option) => option.value);
    expect(new Set(values).size).toBe(values.length);
  });

  it("leaves out 'self' for everyone else", () => {
    expect(OTHER_ROLE_OPTIONS.map((option) => option.value)).not.toContain("self");
    expect(OTHER_ROLE_OPTIONS).toHaveLength(ROLE_OPTIONS.length - 1);
  });
});
