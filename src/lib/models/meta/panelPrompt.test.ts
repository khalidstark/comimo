import { describe, expect, it } from "vitest";
import { DEFAULT_ART_STYLE } from "@/lib/artStyles";
import type { PanelFrame } from "@/lib/types";
import { panelPrompt, type PanelCharacter } from "./prompts";

const frame = (over: Partial<PanelFrame> = {}): PanelFrame => ({ aspect: 1, zone: { side: "none", size: 0 }, ...over });
const nour: PanelCharacter = { name: "Nour", look: "short curly hair", image: 1 };
const karim: PanelCharacter = { name: "Karim", look: "tall, glasses", image: 2 };

describe("panelPrompt", () => {
  it("says nobody recurring is in the panel when there are no characters", () => {
    const text = panelPrompt("A quiet street", [], "wide", frame(), DEFAULT_ART_STYLE);
    expect(text).toContain("None of the recurring characters are in this panel");
    expect(text).not.toContain("Characters:");
    expect(text).toContain("Scene: A quiet street");
  });

  it("lists each character with their reference image and the left-to-right order", () => {
    const text = panelPrompt("Lunch", [nour, karim], "medium", frame(), DEFAULT_ART_STYLE);
    expect(text).toContain("- Nour (reference image 1, their character sheet): short curly hair");
    expect(text).toContain("Left to right in the picture: Nour, then Karim.");
  });

  it("does not print an order line for a single character", () => {
    const text = panelPrompt("Lunch", [nour], "medium", frame(), DEFAULT_ART_STYLE);
    expect(text).not.toContain("Left to right");
  });

  it("describes a character without a sheet by name and look only", () => {
    const text = panelPrompt("Lunch", [{ name: "Sara", look: "red coat", image: null }], "medium", frame(), DEFAULT_ART_STYLE);
    expect(text).toContain("- Sara: red coat");
    expect(text).not.toContain("their character sheet");
  });

  it("reserves the top band for lettering, and the covered corner", () => {
    const text = panelPrompt(
      "Rain",
      [],
      "wide",
      frame({ zone: { side: "top", size: 0.25 }, covered: "bottom-right", coverage: { w: 0.4, h: 0.3 } }),
      DEFAULT_ART_STYLE,
    );
    expect(text).toContain("Leave the top 25% of the panel");
    expect(text).toContain("over the bottom-right corner, covering the left or right 40% of the width and 30% of the height");
  });

  it("only adds the flashback and fix notes when asked", () => {
    const plain = panelPrompt("Rain", [nour], "wide", frame(), DEFAULT_ART_STYLE);
    expect(plain).not.toContain("flashback");
    expect(plain).not.toContain("got some characters wrong");
    const full = panelPrompt("Rain", [nour], "wide", frame(), DEFAULT_ART_STYLE, true, ["Nour wears glasses."]);
    expect(full).toContain("flashback");
    expect(full).toContain("Match their sheets exactly this time: Nour wears glasses.");
  });

  it("names the frame shape from the aspect ratio", () => {
    expect(panelPrompt("x", [], "wide", frame({ aspect: 3 }), DEFAULT_ART_STYLE)).toContain("a very wide panoramic strip (about 3.0 to 1)");
    expect(panelPrompt("x", [], "wide", frame({ aspect: 0.5 }), DEFAULT_ART_STYLE)).toContain("a very tall, narrow vertical frame");
  });
});
