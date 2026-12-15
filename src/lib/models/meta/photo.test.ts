import { describe, expect, it } from "vitest";
import { pickPerson, scrub, type PersonBox } from "./photo";

const box = (x1: number, y1: number, x2: number, y2: number, score = 0.9): PersonBox => ({ x1, y1, x2, y2, score });

describe("pickPerson", () => {
  it("returns null when there are no detections", () => {
    expect(pickPerson([], 100, 100)).toBeNull();
  });

  it("ignores low-confidence and tiny detections", () => {
    expect(pickPerson([box(10, 10, 90, 90, 0.3)], 100, 100)).toBeNull();
    expect(pickPerson([box(0, 0, 10, 10)], 100, 100)).toBeNull();
  });

  it("prefers the larger, more central person", () => {
    const small = box(0, 0, 30, 30);
    const big = box(30, 20, 80, 90);
    expect(pickPerson([small, big], 100, 100)).toBe(big);
  });

  it("prefers a centred person over an equally large one at the edge", () => {
    const edge = box(0, 0, 40, 40);
    const middle = box(30, 30, 70, 70);
    expect(pickPerson([edge, middle], 100, 100)).toBe(middle);
  });
});

describe("scrub", () => {
  it("collapses whitespace and keeps clean sentences", () => {
    expect(scrub("  Adult woman\n with  long hair. Wears a red scarf. ")).toBe("Adult woman with long hair. Wears a red scarf.");
  });

  it("drops sentences that mention sensitive attributes", () => {
    expect(scrub("Adult man with a beard. Light skin and dark eyes. Wears a cap.")).toBe("Adult man with a beard. Wears a cap.");
    expect(scrub("Child, about 8 years old. Has freckles.")).toBe("Has freckles.");
  });

  it("caps the result at 400 characters", () => {
    expect(scrub("a".repeat(600))).toHaveLength(400);
  });
});
