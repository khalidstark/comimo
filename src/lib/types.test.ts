import { describe, expect, it } from "vitest";
import { DEFAULT_STORY_MODE, STORY_MODES, isStoryMode } from "./types";

describe("isStoryMode", () => {
  it("accepts every listed story mode", () => {
    for (const mode of STORY_MODES) expect(isStoryMode(mode)).toBe(true);
  });

  it("refuses unknown strings, other types and different casing", () => {
    expect(isStoryMode("")).toBe(false);
    expect(isStoryMode("Both")).toBe(false);
    expect(isStoryMode("silent")).toBe(false);
    expect(isStoryMode(undefined)).toBe(false);
    expect(isStoryMode(null)).toBe(false);
    expect(isStoryMode(1)).toBe(false);
    expect(isStoryMode(["both"])).toBe(false);
  });

  it("has a default that is itself a story mode", () => {
    expect(isStoryMode(DEFAULT_STORY_MODE)).toBe(true);
  });
});
