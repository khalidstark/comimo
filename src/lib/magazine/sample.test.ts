import { describe, expect, it } from "vitest";
import { sampleDays } from "@/fixtures/days";
import { sampleIssue } from "./sample";

describe("sampleIssue", () => {
  it("is the unnumbered sample issue with a drawn cover", () => {
    const issue = sampleIssue();
    expect(issue.key).toBe("sample");
    expect(issue.sample).toBe(true);
    expect(issue.number).toBeNull();
    expect(issue.cover.drawn).toBe(true);
    expect(issue.cover.tagline).not.toBe("");
  });

  it("has one issue day per sample day, in order", () => {
    const issue = sampleIssue();
    expect(issue.days.map((day) => day.id)).toEqual(sampleDays.map((day) => day.id));
  });

  it("gives every issue day at least one page", () => {
    for (const day of sampleIssue().days) expect(day.pages.length).toBeGreaterThan(0);
  });
});
