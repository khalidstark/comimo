import { describe, expect, it } from "vitest";
import { BUBBLE_ROW_MIN_PX, DESKTOP_PAGE_PX, PHONE_PAGE_PX, letteringHeight } from "./lettering";

describe("letteringHeight", () => {
  it("is just the layer padding when there is nothing to letter", () => {
    expect(letteringHeight({ lines: [] }, 300, 300)).toBe(22);
  });

  it("grows with a caption and with more bubbles", () => {
    const none = letteringHeight({ lines: [] }, 300, 300);
    const caption = letteringHeight({ caption: "Morning at the market", lines: [] }, 300, 300);
    const one = letteringHeight({ lines: ["Hello there"] }, 300, 300);
    const two = letteringHeight({ lines: ["Hello there", "Hi!"] }, 300, 300);
    expect(caption).toBeGreaterThan(none);
    expect(one).toBeGreaterThan(none);
    expect(two).toBeGreaterThan(one);
  });

  it("needs more height when the same text is set in a narrower column", () => {
    const text = { lines: ["A fairly long line of speech that has to wrap in a narrow bubble"] };
    expect(letteringHeight(text, 150, PHONE_PAGE_PX)).toBeGreaterThan(letteringHeight(text, 600, DESKTOP_PAGE_PX));
  });

  it("sets two bubbles side by side only in a wide enough top band", () => {
    const text = { lines: ["Hello there", "Good morning"] };
    const wide = letteringHeight(text, 500, BUBBLE_ROW_MIN_PX);
    const narrow = letteringHeight(text, 500, BUBBLE_ROW_MIN_PX - 1);
    const side = letteringHeight(text, 500, BUBBLE_ROW_MIN_PX, true);
    expect(wide).toBeLessThan(narrow);
    expect(side).toBeGreaterThan(wide);
  });

  it("copes with whitespace-only text", () => {
    expect(Number.isFinite(letteringHeight({ caption: "   ", lines: [" "] }, 200, 300))).toBe(true);
  });
});
