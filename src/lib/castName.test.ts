import { describe, expect, it, vi } from "vitest";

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

const { LIMITS, castName } = await import("./cast");

describe("castName", () => {
  it("keeps a plain name as it is", () => {
    expect(castName("Salma Adel")).toBe("Salma Adel");
  });

  it("turns other characters into spaces and tidies the gaps", () => {
    expect(castName("  Sara_99!  ")).toBe("Sara 99");
  });

  it("keeps Arabic names", () => {
    expect(castName("نور")).toBe("نور");
  });

  it("is empty when no letter is left", () => {
    expect(castName("123 !!")).toBe("");
    expect(castName("")).toBe("");
  });

  it("cuts a long name at a word", () => {
    const name = castName("Abdelrahman Mohamed Ibrahim Elsayed Hassan");
    expect(name.length).toBeLessThanOrEqual(LIMITS.name);
    expect(name).toBe("Abdelrahman Mohamed Ibrahim");
  });

  it("cuts a long single word at the limit", () => {
    expect(castName("a".repeat(LIMITS.name + 10))).toBe("a".repeat(LIMITS.name));
  });
});
