import { describe, expect, it } from "vitest";
import type { PersonMatch, PhotoPerson } from "./index";
import { MATCH_CONFIDENCE, MAX_DRESSED, PEOPLE_PER_PHOTO, peopleWorthALook, pickMatches } from "./outfitPick";

const person = (x1: number, y1: number, x2: number, y2: number, score = 0.9): PhotoPerson => ({ x1, y1, x2, y2, score });
const match = (crop: number, characterId: string, confidence: number) => ({ crop, characterId, confidence }) as PersonMatch;

describe("peopleWorthALook", () => {
  it("drops low-score people and tiny ones (under 2% of the photo)", () => {
    const people = [person(0, 0, 50, 50, 0.3), person(0, 0, 10, 10), person(0, 0, 50, 50)];
    expect(peopleWorthALook(people, 100, 100)).toEqual([people[2]]);
  });

  it("puts the biggest first and keeps at most PEOPLE_PER_PHOTO", () => {
    const sizes = [20, 60, 40, 50, 30];
    const people = sizes.map((s) => person(0, 0, s, s));
    const picked = peopleWorthALook(people, 100, 100);
    expect(picked).toHaveLength(PEOPLE_PER_PHOTO);
    expect(picked.map((p) => p.x2)).toEqual([60, 50, 40]);
  });

  it("does not reorder the caller's array", () => {
    const people = [person(0, 0, 20, 20), person(0, 0, 60, 60)];
    peopleWorthALook(people, 100, 100);
    expect(people[0].x2).toBe(20);
  });
});

describe("pickMatches", () => {
  it("skips matches below the confidence floor", () => {
    expect(pickMatches([match(0, "a", MATCH_CONFIDENCE - 0.01)], ["a"])).toEqual([]);
  });

  it("keeps the most confident match per character", () => {
    const best = match(1, "a", 0.95);
    expect(pickMatches([match(0, "a", 0.8), best], ["a"])).toEqual([best]);
  });

  it("follows the given order and ignores characters not in it", () => {
    const a = match(0, "a", 0.9);
    const b = match(1, "b", 0.8);
    const c = match(2, "c", 0.9);
    expect(pickMatches([a, b, c], ["b", "a"])).toEqual([b, a]);
  });

  it("dresses at most MAX_DRESSED people", () => {
    const ids = ["a", "b", "c", "d"];
    const matches = ids.map((id, i) => match(i, id, 0.9));
    expect(pickMatches(matches, ids)).toHaveLength(MAX_DRESSED);
  });
});
