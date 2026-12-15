import { describe, expect, it } from "vitest";
import { TEMPLATES } from "./templates";

describe("template variants", () => {
  it("give every variant exactly one slot per panel", () => {
    for (const template of TEMPLATES) {
      for (const variant of template.variants) {
        expect(variant.slots.length, `${template.id}, splash at ${variant.focus}`).toBe(template.count);
      }
    }
  });

  it("keep the splash index inside the page and list each focus once", () => {
    for (const template of TEMPLATES) {
      const focuses = template.variants.map((variant) => variant.focus);
      expect(new Set(focuses).size, template.id).toBe(focuses.length);
      for (const focus of focuses) {
        expect(focus).toBeGreaterThanOrEqual(0);
        expect(focus).toBeLessThan(template.count);
      }
    }
  });

  it("only put insets over a real cell slot of the same variant", () => {
    for (const template of TEMPLATES) {
      for (const variant of template.variants) {
        variant.slots.forEach((slot, index) => {
          if (slot.kind !== "inset") return;
          expect(slot.host, `${template.id} slot ${index}`).not.toBe(index);
          expect(variant.slots[slot.host]?.kind, `${template.id} slot ${index}`).toBe("cell");
        });
      }
    }
  });

  it("give every variant a positive page height", () => {
    for (const template of TEMPLATES) {
      for (const variant of template.variants) expect(variant.height, template.id).toBeGreaterThan(0);
    }
  });
});
