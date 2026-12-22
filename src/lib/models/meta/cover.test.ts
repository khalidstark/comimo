import { describe, expect, it } from "vitest";
import { ART_STYLES } from "@/lib/artStyles";
import { coverPrompt } from "./cover";

describe("coverPrompt", () => {
  it("lists the stars and names the reference image of each one that has a sheet", () => {
    const prompt = coverPrompt("a rooftop picnic", [
      { name: "Nour", look: "short curly hair", image: 1 },
      { name: "Mishmish", look: "a ginger cat", image: null },
    ], "zine");
    expect(prompt).toContain("- Nour (reference image 1): short curly hair");
    expect(prompt).toContain("- Mishmish: a ginger cat");
    expect(prompt).toContain("Scene: a rooftop picnic");
    expect(prompt).toContain("Each reference image is a character sheet");
  });

  it("leaves out the sheet instructions when no star has a reference image", () => {
    const prompt = coverPrompt("a quiet street", [{ name: "Karim", look: "tall, with a cap", image: null }], "zine");
    expect(prompt).not.toContain("Each reference image");
    expect(prompt).toContain("- Karim: tall, with a cap");
  });

  it("leaves out the character list when there are no stars", () => {
    expect(coverPrompt("an empty room", [], "zine")).not.toContain("Characters, the stars of the cover:");
  });

  it("ends with the art style and the no-text rule", () => {
    const lines = coverPrompt("a scene", [], "zine").split("\n");
    expect(lines[lines.length - 2]).toBe(ART_STYLES.zine.prompt);
    expect(lines[lines.length - 1]).toMatch(/^No text anywhere in the image/);
  });
});
