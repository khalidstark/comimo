import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MAX_REFERENCES, parseReferences } from "./references";
import { signFileId } from "./fileTokens";

const base = { characterId: "c1", name: "Nour", look: "short hair" };

describe("parseReferences", () => {
  const savedKey = process.env.MODEL_API_KEY;
  beforeEach(() => {
    process.env.MODEL_API_KEY = "test-key";
  });
  afterEach(() => {
    if (savedKey === undefined) delete process.env.MODEL_API_KEY;
    else process.env.MODEL_API_KEY = savedKey;
  });

  it("accepts characters without sheets", () => {
    expect(parseReferences([base])).toEqual([{ ...base, image: null }]);
  });

  it("rejects anything that isn't a short enough array of records", () => {
    expect(parseReferences("nope")).toBeNull();
    expect(parseReferences([null])).toBeNull();
    expect(parseReferences([base], 0)).toBeNull();
    expect(parseReferences(Array.from({ length: MAX_REFERENCES + 1 }, () => base))).toBeNull();
  });

  it("rejects a missing name, an oversized look and an unknown role", () => {
    expect(parseReferences([{ ...base, name: "  " }])).toBeNull();
    expect(parseReferences([{ ...base, look: "x".repeat(2001) }])).toBeNull();
    expect(parseReferences([{ ...base, role: "villain" }])).toBeNull();
  });

  it("keeps a known role", () => {
    expect(parseReferences([{ ...base, role: "pet" }])).toEqual([{ ...base, image: null, role: "pet" }]);
  });

  it("rejects an image that is not decodable", () => {
    expect(parseReferences([{ ...base, image: { mimeType: "text/plain", base64: "AAAA" } }])).toBeNull();
  });

  it("flags a file token this server did not sign as stale when no image came with it", () => {
    expect(parseReferences([{ ...base, fileToken: "file-1.bad" }])).toBe("stale");
  });

  it("keeps the file id of a token this server signed", () => {
    const fileToken = signFileId("file-123");
    expect(fileToken).not.toBeNull();
    expect(parseReferences([{ ...base, fileToken }])).toEqual([{ ...base, image: null, fileId: "file-123" }]);
  });

  it("keeps the box of a one-off only when it is marked as one", () => {
    const box = { x: 0.1, y: 0.2, w: 0.3, h: 0.4 };
    expect(parseReferences([{ ...base, oneOff: true, box }])).toEqual([{ ...base, image: null, oneOff: true, box }]);
    expect(parseReferences([{ ...base, box }])).toEqual([{ ...base, image: null }]);
  });
});
