import { describe, expect, it } from "vitest";
import { outfitFrom } from "./outfit";

const BASE = "Adult woman with long dark hair and round glasses, wearing a grey coat.";

describe("outfitFrom", () => {
  it("returns null when the clothes are missing or too short", () => {
    expect(outfitFrom({}, BASE)).toBeNull();
    expect(outfitFrom({ clothes: "hat" }, BASE)).toBeNull();
    expect(outfitFrom({ clothes: 42 }, BASE)).toBeNull();
  });

  it("returns null when every sentence of the clothes is sensitive", () => {
    expect(outfitFrom({ clothes: "She looks very overweight." }, BASE)).toBeNull();
  });

  it("collapses whitespace and takes the label from the first clause of the clothes", () => {
    const outfit = outfitFrom({ clothes: "  a red   jacket,\nblue jeans " }, BASE);
    expect(outfit?.clothes).toBe("a red jacket, blue jeans");
    expect(outfit?.label).toBe("a red jacket");
  });

  it("keeps a given label and a long enough look", () => {
    const look = "Adult woman with long dark hair and round glasses, wearing a red jacket.";
    const outfit = outfitFrom({ clothes: "a red jacket", label: "Red day", look }, BASE);
    expect(outfit).toEqual({ clothes: "a red jacket", label: "Red day", look });
  });

  it("falls back to the old look plus the new clothes when the look is too short", () => {
    const outfit = outfitFrom({ clothes: "a red jacket", look: "Red." }, BASE);
    expect(outfit?.look).toBe(`${BASE} Now wearing: a red jacket.`);
  });

  it("drops a sentence of the new look that names something sensitive", () => {
    const look = "Adult woman with long dark hair, wearing a red jacket. She has a light complexion.";
    const outfit = outfitFrom({ clothes: "a red jacket", look }, BASE);
    expect(outfit?.look).toBe("Adult woman with long dark hair, wearing a red jacket.");
  });

  it("limits the lengths of clothes and label", () => {
    const outfit = outfitFrom({ clothes: "x".repeat(500), label: "y".repeat(100) }, BASE);
    expect(outfit?.clothes.length).toBeLessThanOrEqual(200);
    expect(outfit?.label.length).toBeLessThanOrEqual(40);
  });
});
