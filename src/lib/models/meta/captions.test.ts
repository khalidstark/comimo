import { describe, expect, it } from "vitest";
import { CAPTION_WORDS, tidyCaption } from "./captions";

describe("tidyCaption", () => {
  it("returns an empty string for non-strings", () => {
    expect(tidyCaption(undefined)).toBe("");
    expect(tidyCaption(42)).toBe("");
  });

  it("collapses whitespace and strips hashtags and quotes", () => {
    expect(tidyCaption('  “A   sunny\n#day” at "home"  ')).toBe("A sunny day at home");
  });

  it("keeps at most CAPTION_WORDS words", () => {
    const long = Array.from({ length: CAPTION_WORDS + 5 }, (_, i) => `w${i}`).join(" ");
    expect(tidyCaption(long).split(" ")).toHaveLength(CAPTION_WORDS);
  });

  it("caps the length at 200 characters", () => {
    expect(tidyCaption("x".repeat(500))).toHaveLength(200);
  });
});
