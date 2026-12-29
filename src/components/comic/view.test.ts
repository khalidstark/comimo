import { describe, expect, it } from "vitest";
import type { Panel } from "@/lib/types";
import { fixedFaces, tailSide, toPanelViews, type PanelArt } from "./view";

const art = (src: string): PanelArt => ({ kind: "url", src });

function panel(index: number, overrides: Partial<Panel> = {}): Panel {
  return {
    index,
    scene: `scene ${index}`,
    dialogue: [],
    characterIds: [],
    image: null,
    consistency: { driftedCharacterIds: [], fixedCharacterIds: [], beforeImage: null },
    ...overrides,
  } as unknown as Panel;
}

describe("tailSide", () => {
  it("puts a speaker from the first half on the left and the second half on the right", () => {
    expect(tailSide("a", ["a", "b"], 0)).toBe("left");
    expect(tailSide("b", ["a", "b"], 0)).toBe("right");
  });

  it("alternates for a speaker who isn't in the panel", () => {
    expect(tailSide("phone", ["a", "b"], 0)).toBe("left");
    expect(tailSide("phone", ["a", "b"], 1)).toBe("right");
  });

  it("alternates when the panel has a single character", () => {
    expect(tailSide("a", ["a"], 1)).toBe("right");
  });

  it("alternates for the middle of an odd lineup", () => {
    expect(tailSide("b", ["a", "b", "c"], 0)).toBe("left");
    expect(tailSide("b", ["a", "b", "c"], 1)).toBe("right");
  });
});

describe("toPanelViews", () => {
  const nameOf = (id: string) => id.toUpperCase();

  it("orders panels by index without changing the input", () => {
    const panels = [panel(2), panel(0), panel(1)];
    const views = toPanelViews(panels, nameOf, () => null);
    expect(views.map((view) => view.index)).toEqual([0, 1, 2]);
    expect(panels.map((p) => p.index)).toEqual([2, 0, 1]);
  });

  it("prefers narration over the caption and says which it used", () => {
    const [narrated, plain] = toPanelViews([panel(0, { narration: "I woke up.", caption: "Morning" }), panel(1, { caption: "Later" })], nameOf, () => null);
    expect(narrated).toMatchObject({ caption: "I woke up.", narrated: true });
    expect(plain).toMatchObject({ caption: "Later", narrated: false });
  });

  it("marks the first panel after a flashback as returning", () => {
    const views = toPanelViews([panel(0), panel(1, { flashback: true }), panel(2), panel(3)], nameOf, () => null);
    expect(views.map((view) => view.flashback)).toEqual([false, true, false, false]);
    expect(views.map((view) => view.returning)).toEqual([false, false, true, false]);
  });

  it("looks up speaker names and picks a tail side for each bubble", () => {
    const [view] = toPanelViews(
      [panel(0, { characterIds: ["a", "b"], dialogue: [{ speakerId: "a", text: "Hi", dir: "ltr" }, { speakerId: "b", text: "مرحبا", dir: "rtl" }] })],
      nameOf,
      () => null,
    );
    expect(view.bubbles).toEqual([
      { speakerId: "a", speaker: "A", text: "Hi", dir: "ltr", tail: "left" },
      { speakerId: "b", speaker: "B", text: "مرحبا", dir: "rtl", tail: "right" },
    ]);
  });

  it("only resolves images a panel actually has", () => {
    const asked: string[] = [];
    const resolve = (_p: Panel, which: "image" | "before") => {
      asked.push(which);
      return art(which);
    };
    const [bare] = toPanelViews([panel(0)], nameOf, resolve);
    expect(bare.image).toBeNull();
    expect(bare.before).toBeNull();
    expect(asked).toEqual([]);

    const [drawn] = toPanelViews(
      [panel(0, { image: { kind: "blob", id: "i" }, consistency: { driftedCharacterIds: ["a"], fixedCharacterIds: ["a"], beforeImage: { kind: "blob", id: "b" } } as Panel["consistency"] })],
      nameOf,
      resolve,
    );
    expect(drawn.image).toEqual(art("image"));
    expect(drawn.before).toEqual(art("before"));
    expect(drawn.fixedNames).toEqual(["A"]);
  });
});

describe("fixedFaces", () => {
  const nameOf = (id: string) => id.toUpperCase();
  const fixed = (index: number, ids: string[], withBefore = true) =>
    panel(index, {
      consistency: {
        driftedCharacterIds: ids,
        fixedCharacterIds: ids,
        beforeImage: withBefore ? { kind: "blob", id: `b${index}` } : null,
      } as Panel["consistency"],
    });

  it("lists each fixed character once with their one-based panel numbers", () => {
    const faces = fixedFaces([fixed(2, ["a"]), fixed(0, ["a", "b"])], nameOf, (id) => art(id));
    expect(faces).toEqual([
      { characterId: "a", name: "A", portrait: art("a"), panels: [1, 3] },
      { characterId: "b", name: "B", portrait: art("b"), panels: [1] },
    ]);
  });

  it("ignores panels that have no 'before' picture", () => {
    expect(fixedFaces([fixed(0, ["a"], false)], nameOf, () => null)).toEqual([]);
  });
});
