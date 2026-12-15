import { describe, expect, it } from "vitest";
import { headRegionFor } from "./sprite";

describe("headRegionFor", () => {
  it("gives pets a larger share of the figure than people", () => {
    expect(headRegionFor("pet")).toBe(0.5);
    expect(headRegionFor("friend")).toBe(0.33);
  });
});
