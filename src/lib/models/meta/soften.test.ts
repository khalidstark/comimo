import { beforeEach, describe, expect, it, vi } from "vitest";

const metaJson = vi.hoisted(() => vi.fn());
vi.mock("./client", () => ({ metaJson }));

import { QUIET_SCENE, softenScene } from "./soften";

describe("softenScene", () => {
  beforeEach(() => metaJson.mockReset());

  it("returns Spark's rewrite with whitespace collapsed", async () => {
    metaJson.mockResolvedValue({ output_text: "  Two friends\n  sit by a window. " });
    expect(await softenScene("a harsh scene")).toBe("Two friends sit by a window.");
    expect(metaJson.mock.calls[0][0]).toBe("/responses");
    expect(JSON.stringify(metaJson.mock.calls[0][1].json.input)).toContain("Scene: a harsh scene");
  });

  it("falls back to the quiet scene when Spark returns nothing", async () => {
    metaJson.mockResolvedValue({ output_text: "   " });
    expect(await softenScene("a harsh scene")).toBe(QUIET_SCENE);
  });

  it("caps the rewrite at 600 characters", async () => {
    metaJson.mockResolvedValue({ output_text: "a".repeat(900) });
    expect(await softenScene("scene")).toHaveLength(600);
  });

  it("passes the visitor id as the safety identifier only when there is one", async () => {
    metaJson.mockResolvedValue({ output_text: "ok" });
    await softenScene("scene", { visitorId: "v1" });
    expect(metaJson.mock.calls[0][1].json.safety_identifier).toBe("v1");
    await softenScene("scene");
    expect(metaJson.mock.calls[1][1].json).not.toHaveProperty("safety_identifier");
  });
});
