import { describe, expect, it } from "vitest";
import type { CharacterReference, ModelImage } from "../index";
import type { ScriptPanel } from "@/lib/types";
import { pickReferences } from "./image";

const PNG: ModelImage = { mimeType: "image/png", data: Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) };

const ref = (characterId: string, extra: Partial<CharacterReference> = {}): CharacterReference => ({
  characterId,
  name: characterId,
  look: "",
  image: PNG,
  ...extra,
});

const panel = (characterIds: string[], speakers: string[] = []): ScriptPanel =>
  ({ characterIds, dialogue: speakers.map((speakerId) => ({ speakerId, text: "hi" })) }) as unknown as ScriptPanel;

describe("pickReferences", () => {
  it("puts speakers first and keeps at most three characters", () => {
    const refs = ["a", "b", "c", "d"].map((id) => ref(id));
    const picked = pickReferences(panel(["a", "b", "c", "d"], ["d"]), refs);
    expect([...picked]).toEqual(["d", "a", "b"]);
  });

  it("ignores speakers who are not in the panel", () => {
    const picked = pickReferences(panel(["a"], ["ghost"]), [ref("a"), ref("ghost")]);
    expect([...picked]).toEqual(["a"]);
  });

  it("skips characters with no usable sheet, and accepts an uploaded file id instead of an image", () => {
    const refs = [ref("a", { image: null }), ref("b", { image: null, fileId: "file-1" }), ref("c", { image: { mimeType: "image/png", data: new Uint8Array(4) } })];
    const picked = pickReferences(panel(["a", "b", "c"]), refs);
    expect([...picked]).toEqual(["b"]);
  });

  it("answers an empty set for a panel with nobody in it", () => {
    expect(pickReferences(panel([]), [ref("a")]).size).toBe(0);
  });
});
