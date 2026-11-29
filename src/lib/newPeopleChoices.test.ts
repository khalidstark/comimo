import { beforeEach, describe, expect, it, vi } from "vitest";

const meta = new Map<string, unknown>();
vi.mock("./store", () => ({
  getMeta: async (key: string) => meta.get(key) ?? null,
  setMeta: async (key: string, value: unknown) => {
    meta.set(key, value);
  },
}));

const { declinedKeys, neverAskKeys, rememberLater, rememberNever } = await import("./newPeopleChoices");
const { newPersonKey } = await import("./newPeople");

beforeEach(() => meta.clear());

describe("new people choices", () => {
  it("starts empty", async () => {
    expect((await neverAskKeys()).size).toBe(0);
    expect((await declinedKeys("2026-01-01")).size).toBe(0);
  });

  it("remembers a name for good, once", async () => {
    await rememberNever({ name: "Mona" });
    await rememberNever({ name: "Mona" });
    const never = await neverAskKeys();
    expect([...never]).toEqual([newPersonKey({ name: "Mona" })]);
  });

  it("'later' only applies to the day it was said", async () => {
    await rememberLater("2026-01-01", { name: "Omar" });
    expect((await declinedKeys("2026-01-01")).has(newPersonKey({ name: "Omar" }))).toBe(true);
    expect((await declinedKeys("2026-01-02")).size).toBe(0);
    expect((await neverAskKeys()).size).toBe(0);
  });

  it("declinedKeys joins the never list with the day's list", async () => {
    await rememberNever({ name: "Mona" });
    await rememberLater("2026-01-01", { name: "Omar" });
    expect((await declinedKeys("2026-01-01")).size).toBe(2);
  });

  it("ignores a corrupt stored list", async () => {
    meta.set("newPeople:never", "{not json");
    expect((await neverAskKeys()).size).toBe(0);
    meta.set("newPeople:never", JSON.stringify(["a", 3, null]));
    expect([...(await neverAskKeys())]).toEqual(["a"]);
  });

  it("keeps only the 200 most recent names", async () => {
    meta.set("newPeople:never", JSON.stringify(Array.from({ length: 200 }, (_, i) => `k${i}`)));
    await rememberNever({ name: "Newcomer" });
    const never = await neverAskKeys();
    expect(never.size).toBe(200);
    expect(never.has("k0")).toBe(false);
    expect(never.has(newPersonKey({ name: "Newcomer" }))).toBe(true);
  });
});
