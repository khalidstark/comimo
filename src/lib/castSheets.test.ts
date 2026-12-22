import { describe, expect, it, vi } from "vitest";
import type { Character, ReferenceSheet } from "./types";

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

const { referenceKey, referenceFileTokenFor, withReferenceFile } = await import("./cast");

const sheet = (id: string, file?: ReferenceSheet["file"]): ReferenceSheet => ({ image: { kind: "blob", id }, ...(file ? { file } : {}) });
const person = (zine?: ReferenceSheet): Character =>
  ({ id: "c1", name: "Nour", referenceSheets: zine ? { zine } : {} }) as unknown as Character;

describe("referenceKey", () => {
  it("names an uploaded sheet by its blob id", () => {
    expect(referenceKey({ kind: "blob", id: "abc" })).toBe("blob:abc");
  });
});

describe("withReferenceFile", () => {
  it("stores the token together with the sheet it came from", () => {
    const next = withReferenceFile(person(sheet("s1")), "zine", "tok");
    expect(next.referenceSheets?.zine?.file).toEqual({ token: "tok", sheet: "blob:s1" });
  });

  it("forgets the token when given null", () => {
    const withToken = withReferenceFile(person(sheet("s1")), "zine", "tok");
    const cleared = withReferenceFile(withToken, "zine", null);
    expect(cleared.referenceSheets?.zine?.file).toBeUndefined();
  });

  it("leaves a character with no sheet in that style unchanged", () => {
    const nobody = person();
    expect(withReferenceFile(nobody, "zine", "tok")).toBe(nobody);
  });
});

describe("referenceFileTokenFor", () => {
  it("returns the token while the sheet is the one it was uploaded from", () => {
    const character = person(sheet("s1", { token: "tok", sheet: "blob:s1" }));
    expect(referenceFileTokenFor(character, "zine")).toBe("tok");
  });

  it("ignores a token left over from an earlier sheet", () => {
    const character = person(sheet("s2", { token: "tok", sheet: "blob:s1" }));
    expect(referenceFileTokenFor(character, "zine")).toBeUndefined();
  });

  it("is undefined when there is no sheet", () => {
    expect(referenceFileTokenFor(person(), "zine")).toBeUndefined();
  });
});
