import { describe, expect, it } from "vitest";
import { DRAW_SIZES, drawSize, hashString, snapAspect } from "./page";
import { TEMPLATES, templateById } from "./templates";

describe("snapAspect and drawSize", () => {
  it("snaps to the nearest drawable aspect ratio", () => {
    expect(snapAspect(1.01)).toBe(1);
    expect(snapAspect(10)).toBe(Math.round(DRAW_SIZES.reduce((a, b) => (b.aspect > a.aspect ? b : a)).aspect * 10_000) / 10_000);
  });

  it("returns a draw size for every drawable aspect", () => {
    for (const option of DRAW_SIZES) expect(drawSize(option.aspect)).toBe(option.size);
  });
});

describe("hashString", () => {
  it("is deterministic and an unsigned 32-bit integer", () => {
    expect(hashString("day-1")).toBe(hashString("day-1"));
    expect(hashString("day-1")).not.toBe(hashString("day-2"));
    const value = hashString("anything");
    expect(Number.isInteger(value)).toBe(true);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThan(2 ** 32);
  });

  it("matches the FNV-1a offset basis for an empty string", () => {
    expect(hashString("")).toBe(0x811c9dc5);
  });
});

describe("templateById", () => {
  it("finds every template by its id", () => {
    for (const template of TEMPLATES) expect(templateById(template.id)).toBe(template);
  });

  it("returns undefined for an unknown id", () => {
    expect(templateById("no-such-template")).toBeUndefined();
  });
});
