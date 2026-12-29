import { describe, expect, it } from "vitest";
import type { CastBrief } from "@/lib/types";
import { toComicScript } from "./script";

const cast = [{ id: "karim" }, { id: "nour" }] as unknown as CastBrief[];

function panel(overrides: Record<string, unknown> = {}) {
  return { page: 1, scene: "A kitchen", characterIds: ["karim"], dialogue: [], ...overrides };
}

function answer(overrides: Record<string, unknown> = {}) {
  return JSON.stringify({
    safety: "ok",
    mood: "sunny",
    heavy: false,
    title: "A day",
    checkInQuestions: [],
    panels: [panel(), panel(), panel(), panel()],
    ...overrides,
  });
}

describe("toComicScript", () => {
  it("rejects answers that are not JSON", () => {
    expect(() => toComicScript("not json", cast)).toThrow("answer was not JSON");
  });

  it("returns an empty script on a crisis flag", () => {
    const script = toComicScript(JSON.stringify({ safety: "crisis" }), cast);
    expect(script.safety).toBe("crisis");
    expect(script.panels).toEqual([]);
    expect(script.heavy).toBe(true);
  });

  it("rejects a missing safety flag, an unknown mood and a missing heavy flag", () => {
    expect(() => toComicScript(answer({ safety: undefined }), cast)).toThrow("missing safety flag");
    expect(() => toComicScript(answer({ mood: "angry" }), cast)).toThrow("unknown mood");
    expect(() => toComicScript(answer({ heavy: undefined }), cast)).toThrow("missing heavy flag");
  });

  it("rejects a page with too few panels", () => {
    expect(() => toComicScript(answer({ panels: [panel(), panel()] }), cast)).toThrow("don't make 1 to 3 pages");
  });

  it("never treats a sunny day as heavy", () => {
    const script = toComicScript(answer({ heavy: true, checkInQuestions: ["How are you?", "What helped?"] }), cast);
    expect(script.heavy).toBe(false);
    expect(script.checkInQuestions).toEqual([]);
  });

  it("needs two check-in questions on a heavy day", () => {
    expect(() => toComicScript(answer({ mood: "rainy", heavy: true, checkInQuestions: ["Only one"] }), cast)).toThrow("check-in questions");
    const script = toComicScript(answer({ mood: "rainy", heavy: true, checkInQuestions: ["One?", "Two?", "", "Three?", "Four?"] }), cast);
    expect(script.heavy).toBe(true);
    expect(script.checkInQuestions).toEqual(["One?", "Two?", "Three?"]);
  });

  it("falls back to a default title and drops unknown characters", () => {
    const script = toComicScript(answer({ title: "  ", panels: [panel({ characterIds: ["ghost", "nour"] }), panel(), panel(), panel()] }), cast);
    expect(script.title).toBe("Today");
    expect(script.panels[0].characterIds).toEqual(["nour"]);
  });

  it("adds a speaker to the panel's characters", () => {
    const script = toComicScript(
      answer({ panels: [panel({ dialogue: [{ speakerId: "nour", text: "Hi" }] }), panel(), panel(), panel()] }),
      cast,
    );
    expect(script.panels[0].characterIds).toContain("nour");
    expect(script.panels[0].dialogue[0]).toMatchObject({ speakerId: "nour", text: "Hi" });
  });
});
