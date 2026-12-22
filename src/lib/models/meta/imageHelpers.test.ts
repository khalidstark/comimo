import { describe, expect, it } from "vitest";
import type { ModelImage } from "../index";
import { MetaApiError } from "./client";
import { dataUrl, isContentPolicyError, isFileId, isMissingFileError, isSendableImage, sniffImageType } from "./image";

const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00]);
const WEBP = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

describe("sniffImageType", () => {
  it("recognises PNG, JPEG and WebP by their first bytes", () => {
    expect(sniffImageType(PNG)).toBe("image/png");
    expect(sniffImageType(JPEG)).toBe("image/jpeg");
    expect(sniffImageType(WEBP)).toBe("image/webp");
  });

  it("answers null for SVG, empty and truncated data", () => {
    expect(sniffImageType(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull();
    expect(sniffImageType(new Uint8Array())).toBeNull();
    expect(sniffImageType(PNG.subarray(0, 4))).toBeNull();
    expect(sniffImageType(WEBP.subarray(0, 8))).toBeNull();
  });
});

describe("isSendableImage", () => {
  it("accepts bytes that match the declared type", () => {
    expect(isSendableImage({ data: PNG, mimeType: "image/png" } as ModelImage)).toBe(true);
  });

  it("refuses a declared type that doesn't match the bytes", () => {
    expect(isSendableImage({ data: PNG, mimeType: "image/jpeg" } as ModelImage)).toBe(false);
  });

  it("refuses an image over 5 MB", () => {
    const big = new Uint8Array(5 * 1024 * 1024 + 1);
    big.set(PNG);
    expect(isSendableImage({ data: big, mimeType: "image/png" } as ModelImage)).toBe(false);
  });
});

describe("dataUrl", () => {
  it("encodes the bytes as base64 with the declared type", () => {
    expect(dataUrl({ data: Uint8Array.from([104, 105]), mimeType: "image/png" } as ModelImage)).toBe("data:image/png;base64,aGk=");
  });
});

describe("isFileId", () => {
  it("accepts Files API ids and refuses anything else", () => {
    expect(isFileId("file-abc_123-XY")).toBe(true);
    expect(isFileId("abc")).toBe(false);
    expect(isFileId("file-")).toBe(false);
    expect(isFileId("file-a/b")).toBe(false);
    expect(isFileId(`file-${"a".repeat(65)}`)).toBe(false);
  });
});

describe("isContentPolicyError", () => {
  it("is true only for a Meta error with the content policy code", () => {
    expect(isContentPolicyError(new MetaApiError("bad-request", 400, "no", "content_policy_violation"))).toBe(true);
    expect(isContentPolicyError(new MetaApiError("bad-request", 400, "no", "other"))).toBe(false);
    expect(isContentPolicyError(new Error("content_policy_violation"))).toBe(false);
  });
});

describe("isMissingFileError", () => {
  it("recognises a 400 or 404 that talks about a file", () => {
    expect(isMissingFileError(new MetaApiError("not-found", 404, "File not found"))).toBe(true);
    expect(isMissingFileError(new MetaApiError("bad-request", 400, "bad", "file_not_found"))).toBe(true);
  });

  it("ignores other statuses, other messages and other errors", () => {
    expect(isMissingFileError(new MetaApiError("server", 500, "file missing"))).toBe(false);
    expect(isMissingFileError(new MetaApiError("bad-request", 400, "prompt too long"))).toBe(false);
    expect(isMissingFileError(new Error("file"))).toBe(false);
  });
});
