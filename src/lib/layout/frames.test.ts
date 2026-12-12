import { describe, expect, it } from "vitest";
import { zoneFor } from "./frames";

const sizes = [{ w: 400, h: 300, topCut: 0, band: 0 }];

describe("zoneFor", () => {
  it("reserves no zone for a panel with no lettering", () => {
    expect(zoneFor({ lines: [] }, sizes, 1.3)).toEqual({ side: "none", size: 0 });
  });

  it("puts a short caption in a top band of at least 20% of the panel", () => {
    const zone = zoneFor({ caption: "Morning", lines: [] }, sizes, 1.3);
    expect(zone.side).toBe("top");
    expect(zone.size).toBeGreaterThanOrEqual(0.2);
    expect(zone.size).toBeLessThanOrEqual(0.44);
  });

  it("keeps the top band for panels narrower than 1.6:1 however much text there is", () => {
    const lines = Array.from({ length: 4 }, () => "A fairly long line of speech for the bubble");
    const zone = zoneFor({ caption: "A long caption that goes on", lines }, sizes, 1.2);
    expect(zone.side).toBe("top");
    expect(zone.size).toBeLessThanOrEqual(0.44);
  });
});
