import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { starterCast } from "@/fixtures/cast";
import { mockModels } from "./mock";

const cast = starterCast.map(({ id, name, role, look, personality, aliases }) => ({ id, name, role, look, personality, aliases }));

async function write(transcript: string) {
  const pending = mockModels.writeScript(transcript, cast);
  await vi.runAllTimersAsync();
  return pending;
}

describe("mock writeScript", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("returns a crisis result with no panels when the note hints at self-harm", async () => {
    const script = await write("some days I want to end my life");
    expect(script.safety).toBe("crisis");
    expect(script.panels).toEqual([]);
    expect(script.title).toBe("");
  });

  it("gives the same story for the same note", async () => {
    const first = await write("Went to the market with Teta today.");
    const second = await write("Went to the market with Teta today.");
    expect(second.title).toBe(first.title);
    expect(second.panels.length).toBe(first.panels.length);
  });

  it("picks a heavy day, with check-in questions, when the note sounds overwhelmed", async () => {
    const script = await write("I am so overwhelmed by the deadline");
    expect(script.heavy).toBe(true);
    expect(script.checkInQuestions.length).toBeGreaterThan(0);
  });

  it("adds a second page for a note marked with [mock:pages]", async () => {
    const script = await write("A quiet day. [mock:pages]");
    expect(script.pages).toHaveLength(2);
  });

  it("numbers the panels in order", async () => {
    const script = await write("A quiet day.");
    expect(script.panels.map((panel) => panel.index)).toEqual(script.panels.map((_, i) => i));
  });
});
