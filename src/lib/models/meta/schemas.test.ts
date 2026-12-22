import { describe, expect, it } from "vitest";
import { judgeSchema, matchSchema, scriptSchema } from "./prompts";

type Item = { required: string[]; properties: Record<string, unknown>; additionalProperties: boolean };

describe("judgeSchema", () => {
  const schema = judgeSchema(3);
  const list = (schema.properties.characters as unknown) as { minItems: number; maxItems: number; items: Item };

  it("asks for exactly one verdict per character", () => {
    expect(list.minItems).toBe(3);
    expect(list.maxItems).toBe(3);
  });

  it("closes each verdict with every field required", () => {
    expect(list.items.additionalProperties).toBe(false);
    expect([...list.items.required].sort()).toEqual(Object.keys(list.items.properties).sort());
  });
});

describe("matchSchema", () => {
  const schema = matchSchema(2, ["a", "b"]);
  const list = (schema.properties.people as unknown) as { minItems: number; maxItems: number; items: Item };

  it("asks for one answer per cut-out", () => {
    expect(list.minItems).toBe(2);
    expect(list.maxItems).toBe(2);
  });

  it("lets an answer name a cast id or none, and nothing else", () => {
    const id = list.items.properties.characterId as { enum: string[] };
    expect(id.enum).toEqual(["a", "b", "none"]);
  });

  it("closes each answer with every field required", () => {
    expect(list.items.additionalProperties).toBe(false);
    expect([...list.items.required].sort()).toEqual(Object.keys(list.items.properties).sort());
  });
});

describe("scriptSchema", () => {
  const schema = scriptSchema(["self", "teta"]);
  const panels = (schema.properties.panels as unknown) as { items: Item };

  it("requires every top-level property", () => {
    expect([...schema.required].sort()).toEqual(Object.keys(schema.properties).sort());
  });

  it("requires every panel property and closes the panel", () => {
    expect(panels.items.additionalProperties).toBe(false);
    expect([...panels.items.required].sort()).toEqual(Object.keys(panels.items.properties).sort());
  });

  it("limits character ids in a panel to this request's cast", () => {
    const ids = (panels.items.properties.characterIds as { items: { enum: string[] } }).items.enum;
    expect(ids).toEqual(["self", "teta"]);
  });
});
