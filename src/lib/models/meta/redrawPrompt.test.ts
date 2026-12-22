import { describe, expect, it } from "vitest";
import { ART_STYLES, DEFAULT_ART_STYLE } from "@/lib/artStyles";
import { redrawPrompt } from "./prompts";

describe("redrawPrompt", () => {
  const style = DEFAULT_ART_STYLE;

  it("points a fix at the character's sheet image", () => {
    const text = redrawPrompt([{ name: "Karim", where: "on the left", differences: ["grey hoodie", "no glasses"], image: 2 }], style);
    expect(text).toContain("- Karim, on the left in image 1, must look exactly like the character sheet in image 2. Fix: grey hoodie; no glasses.");
  });

  it("points a one-off at an earlier panel instead of a sheet", () => {
    const text = redrawPrompt([{ name: "Omar", where: "on the right", differences: ["wrong shirt"], image: 3, oneOff: true }], style);
    expect(text).toContain("Omar in image 3 (an earlier panel of this comic)");
    expect(text).not.toContain("character sheet in image 3");
  });

  it("lists every target and ends with the art style and the no-text rule", () => {
    const text = redrawPrompt(
      [
        { name: "A", where: "left", differences: ["x"], image: 2 },
        { name: "B", where: "right", differences: ["y"], image: 3 },
      ],
      style,
    );
    expect(text.split("\n").filter((line) => line.startsWith("- "))).toHaveLength(2);
    expect(text).toContain(ART_STYLES[style].prompt);
    expect(text.split("\n").at(-2)).toBe(ART_STYLES[style].prompt);
  });
});
