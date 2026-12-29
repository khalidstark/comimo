import { describe, expect, it } from "vitest";
import { DEMO_TITLE, DEMO_TRANSCRIPT, demoPanels } from "./demoContent";

describe("home demo content", () => {
  it("has a title and a transcript", () => {
    expect(DEMO_TITLE.trim()).not.toBe("");
    expect(DEMO_TRANSCRIPT.trim()).not.toBe("");
  });

  it("gives every panel art in both styles, a caption, a speaker and a line", () => {
    expect(demoPanels).toHaveLength(4);
    for (const panel of demoPanels) {
      expect(panel.art.zine.src).not.toBe(panel.art.painterly.src);
      expect(panel.caption.trim()).not.toBe("");
      expect(panel.speaker.trim()).not.toBe("");
      expect(panel.line.trim()).not.toBe("");
    }
  });

  it("uses a different picture for each panel", () => {
    const sources = demoPanels.flatMap((p) => [p.art.zine.src, p.art.painterly.src]);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it("gives a before picture in both styles wherever one is set", () => {
    for (const panel of demoPanels) {
      if (!panel.before) continue;
      expect(panel.before.zine.src).not.toBe(panel.art.zine.src);
      expect(panel.before.painterly.src).not.toBe(panel.art.painterly.src);
    }
  });
});
