import { describe, expect, it } from "vitest";
import { weekFrom } from "./week";

const days = ["d1", "d2"];

describe("weekFrom", () => {
  it("rejects answers that are not objects", () => {
    expect(weekFrom(null, days)).toBeNull();
    expect(weekFrom("text", days)).toBeNull();
  });

  it("returns null when no good thing survives", () => {
    expect(weekFrom({ headline: "h", goodThings: [{ text: "ok", dayId: "unknown", kind: "did" }], line: "l" }, days)).toBeNull();
    expect(weekFrom({ headline: "h", goodThings: [], line: "l" }, days)).toBeNull();
  });

  it("drops advice, unknown days and bad panel indexes", () => {
    const answer = weekFrom(
      {
        headline: "",
        goodThings: [
          { text: "You should rest more", dayId: "d1", kind: "did" },
          { text: "Walked by the sea", dayId: "d1", kind: "did", panel: 5 },
          { text: "A friend called", dayId: "d2", kind: "other", panel: 1 },
        ],
        line: "Remember to smile",
      },
      days,
      { d1: 2, d2: 3 },
    );
    expect(answer).toEqual({
      headline: "Your week",
      goodThings: [
        { text: "Walked by the sea", dayId: "d1", kind: "did" },
        { text: "A friend called", dayId: "d2", kind: "happened", panel: 1 },
      ],
      line: "",
    });
  });

  it("keeps at most six good things", () => {
    const goodThings = Array.from({ length: 9 }, (_, i) => ({ text: `Thing ${i}`, dayId: "d1", kind: "did" }));
    expect(weekFrom({ headline: "h", goodThings, line: "l" }, days)?.goodThings).toHaveLength(6);
  });
});
