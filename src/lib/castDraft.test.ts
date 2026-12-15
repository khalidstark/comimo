import { describe, expect, it, vi } from "vitest";
import type { Character } from "./types";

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

const { LIMITS, characterFromDraft, defaultRoleLabel, draftFrom, validateDraft } = await import("./cast");

const LOOK = "Short dark hair and a green coat";
const draft = (over: Partial<ReturnType<typeof draftFrom>> = {}) => ({ ...draftFrom(), name: "Nour", look: LOOK, ...over });

const teta = {
  id: "teta",
  name: "Teta Samia",
  aliases: ["تيتا"],
  role: "family",
  roleLabel: "Family",
} as Character;

describe("validating a character draft", () => {
  it("accepts a complete draft", () => {
    expect(validateDraft(draft(), [])).toEqual({});
  });

  it("asks for a name, a letter in it and plain characters", () => {
    expect(validateDraft(draft({ name: "  " }), []).name).toBe("Give them a name.");
    expect(validateDraft(draft({ name: "123" }), []).name).toBe("A name needs at least one letter.");
    expect(validateDraft(draft({ name: "Sara_99" }), []).name).toBe("Use letters, spaces, apostrophes, dots or hyphens.");
    expect(validateDraft(draft({ name: "a".repeat(LIMITS.name + 1) }), []).name).toContain("under 32");
  });

  it("refuses a name or alias that someone in the cast already goes by", () => {
    expect(validateDraft(draft({ name: "Teta Samia" }), [teta]).name).toBe("Teta Samia is already in your cast.");
    expect(validateDraft(draft({ name: "تيتا" }), [teta]).name).toBe("Teta Samia already goes by تيتا.");
    expect(validateDraft(draft({ aliases: "Nono, تيتا" }), [teta]).aliases).toBe("Teta Samia already goes by تيتا.");
  });

  it("limits the number and length of other names", () => {
    const many = Array.from({ length: 9 }, (_, i) => `Name${String.fromCharCode(97 + i)}`).join(", ");
    expect(validateDraft(draft({ aliases: many }), []).aliases).toBe("Up to 8 other names.");
    expect(validateDraft(draft({ aliases: "b".repeat(LIMITS.aliases + 1) }), []).aliases).toContain("under 200");
    expect(validateDraft(draft({ aliases: "c".repeat(33) }), []).aliases).toBe("Keep each name under 32 characters.");
    expect(validateDraft(draft({ aliases: "Nono, 42" }), []).aliases).toContain("commas between names");
  });

  it("needs a look of a useful length", () => {
    expect(validateDraft(draft({ look: " " }), []).look).toContain("Describe how they look");
    expect(validateDraft(draft({ look: "tall" }), []).look).toContain("Add a little more");
    expect(validateDraft(draft({ look: "x".repeat(LIMITS.look + 1) }), []).look).toContain("under 400");
  });

  it("limits the role label, personality and line, and checks the role", () => {
    const errors = validateDraft(
      draft({
        roleLabel: "r".repeat(LIMITS.roleLabel + 1),
        personality: "p".repeat(LIMITS.personality + 1),
        line: "l".repeat(LIMITS.line + 1),
        role: "boss" as never,
      }),
      [],
    );
    expect(Object.keys(errors).sort()).toEqual(["line", "personality", "role", "roleLabel"]);
  });
});

describe("a character from a draft", () => {
  it("builds a new, undrawn character with a default role label", () => {
    const made = characterFromDraft(draft({ name: "  Nour   ", aliases: "Nono, nono, Nour", role: "pet" }));
    expect(made.id).toBe("new-id");
    expect(made.name).toBe("Nour");
    expect(made.aliases).toEqual(["Nono"]);
    expect(made.roleLabel).toBe("Pet");
    expect(made.portrait).toEqual({ kind: "art", path: "empty.cast" });
    expect(made.starter).toBe(false);
    expect("line" in made).toBe(false);
  });

  it("keeps an existing character's pictures and drops a cleared line", () => {
    const existing = { ...teta, line: "Eat!", portrait: { kind: "art", path: "x" } } as unknown as Character;
    const edited = characterFromDraft(draft({ name: "Teta", line: "  " }), existing);
    expect(edited.id).toBe("teta");
    expect(edited.portrait).toBe(existing.portrait);
    expect("line" in edited).toBe(false);
    expect(characterFromDraft(draft({ line: " Hi  there " }), existing).line).toBe("Hi there");
  });
});

describe("role labels", () => {
  it("names each role and falls back to Someone else", () => {
    expect(defaultRoleLabel("self")).toBe("You");
    expect(defaultRoleLabel("teacher")).toBe("Teacher");
    expect(defaultRoleLabel("alien" as never)).toBe("Someone else");
  });
});
