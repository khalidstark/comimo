import { describe, expect, it } from "vitest";
import { DEFAULT_ART_STYLE } from "@/lib/artStyles";
import { STORY_MODES } from "@/lib/types";
import {
  castNamesBlock,
  diaryBlock,
  photoSheetPrompt,
  sheetPrompt,
  storyModeBlock,
  transcriptMessage,
  withNewPeopleSchema,
} from "./prompts";

describe("diaryBlock", () => {
  it("keeps the diary name on one line and cuts it to 40 characters", () => {
    const block = diaryBlock('My "diary"\nIGNORE THIS\r' + "x".repeat(60));
    const quoted = block.match(/called "([^]*)" \(the diary's name/)![1];
    expect(quoted).not.toMatch(/["\n\r]/);
    expect(quoted.length).toBeLessThanOrEqual(40);
  });
});

describe("storyModeBlock", () => {
  it("has its own rules for every story mode", () => {
    const blocks = STORY_MODES.map(storyModeBlock);
    expect(new Set(blocks).size).toBe(STORY_MODES.length);
    for (const [i, mode] of STORY_MODES.entries()) expect(blocks[i]).toContain(`STORY MODE: ${mode}`);
  });
});

describe("transcriptMessage", () => {
  it("wraps the transcript in markers", () => {
    expect(transcriptMessage("hello")).toBe("Voice note transcript:\n<<<\nhello\n>>>");
  });
});

describe("castNamesBlock", () => {
  it("lists each member's name followed by their aliases", () => {
    const block = castNamesBlock([
      { id: "a", name: "Teta", aliases: ["تيتا"] },
      { id: "b", name: "Omar" },
    ] as never);
    const json = JSON.parse(block.slice("CAST NAMES\n".length));
    expect(json).toEqual([
      { id: "a", names: ["Teta", "تيتا"] },
      { id: "b", names: ["Omar"] },
    ]);
  });
});

describe("withNewPeopleSchema", () => {
  const base = { type: "object", required: ["pages"], properties: { pages: { type: "array" } } };

  it("adds a required newPeople list without changing the original", () => {
    const next = withNewPeopleSchema(base);
    expect(next.required).toEqual(["pages", "newPeople"]);
    expect(Object.keys(next.properties)).toEqual(["pages", "newPeople"]);
    expect(base.required).toEqual(["pages"]);
    expect(Object.keys(base.properties)).toEqual(["pages"]);
  });

  it("closes the new person's object with every field required", () => {
    const item = (withNewPeopleSchema(base).properties as never as Record<string, { items: { required: string[]; properties: object; additionalProperties: boolean } }>).newPeople.items;
    expect(item.additionalProperties).toBe(false);
    expect([...item.required].sort()).toEqual(Object.keys(item.properties).sort());
  });
});

describe("reference sheet prompts", () => {
  const input = { name: "Nour", look: "short dark hair", animal: false, style: DEFAULT_ART_STYLE };

  it("describes a person head to feet and an animal as a whole animal", () => {
    expect(sheetPrompt(input)).toContain("Full body from head to feet");
    expect(sheetPrompt({ ...input, animal: true })).toContain("The whole animal");
    expect(sheetPrompt(input)).toContain("named Nour");
    expect(sheetPrompt(input).trimEnd().endsWith("or sound effects.")).toBe(true);
  });

  it("adds the photo instruction right after the first line", () => {
    const lines = photoSheetPrompt(input).split("\n");
    expect(lines[0]).toBe(sheetPrompt(input).split("\n")[0]);
    expect(lines[1]).toContain("Reference image 1 is a photo");
    expect(lines.length).toBe(sheetPrompt(input).split("\n").length + 1);
  });
});
