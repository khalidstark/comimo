import { describe, expect, it } from "vitest";
import { ART_STYLES, DEFAULT_ART_STYLE } from "@/lib/artStyles";
import { outfitSheetPrompt } from "./prompts";

describe("outfitSheetPrompt", () => {
  const base = { name: "Nour", clothes: "a red coat", style: DEFAULT_ART_STYLE, photo: false };

  it("names the character and the new clothes", () => {
    const text = outfitSheetPrompt(base);
    expect(text).toContain("named Nour");
    expect(text).toContain("New clothes: a red coat.");
  });

  it("mentions image 2 only when a photo is supplied", () => {
    expect(outfitSheetPrompt(base)).not.toContain("Image 2");
    expect(outfitSheetPrompt({ ...base, photo: true })).toContain("Image 2 is a photo of someone wearing these clothes");
  });

  it("includes the art style's prompt", () => {
    expect(outfitSheetPrompt(base)).toContain(ART_STYLES[DEFAULT_ART_STYLE].prompt);
  });
});
