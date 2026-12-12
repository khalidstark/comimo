import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isTrustedSheet, signFileId, signSheet, verifyFileToken } from "./fileTokens";

const original = process.env.MODEL_API_KEY;

beforeEach(() => {
  process.env.MODEL_API_KEY = "test-key-one";
});

afterEach(() => {
  if (original === undefined) delete process.env.MODEL_API_KEY;
  else process.env.MODEL_API_KEY = original;
});

describe("file tokens", () => {
  it("round-trips a signed file id", () => {
    const token = signFileId("file-abc_123");
    expect(token).toMatch(/^file-abc_123\./);
    expect(verifyFileToken(token)).toBe("file-abc_123");
  });

  it("refuses to sign anything that is not a file id", () => {
    expect(signFileId("not-a-file")).toBeNull();
    expect(signFileId("file-a.b")).toBeNull();
  });

  it("rejects a tampered id or mac", () => {
    const token = signFileId("file-abc")!;
    expect(verifyFileToken(token.replace("file-abc", "file-abd"))).toBeNull();
    expect(verifyFileToken(`${token}x`)).toBeNull();
    expect(verifyFileToken("file-abc.")).toBeNull();
    expect(verifyFileToken("file-abc")).toBeNull();
  });

  it("rejects non-strings and overlong tokens", () => {
    expect(verifyFileToken(undefined)).toBeNull();
    expect(verifyFileToken(42)).toBeNull();
    expect(verifyFileToken(`file-${"a".repeat(130)}.xxxx`)).toBeNull();
  });

  it("stops accepting tokens after the key changes", () => {
    const token = signFileId("file-abc")!;
    process.env.MODEL_API_KEY = "test-key-two";
    expect(verifyFileToken(token)).toBeNull();
  });

  it("signs nothing without a key", () => {
    const token = signFileId("file-abc")!;
    delete process.env.MODEL_API_KEY;
    expect(signFileId("file-abc")).toBeNull();
    expect(verifyFileToken(token)).toBeNull();
  });
});

describe("sheet tokens", () => {
  const bytes = new Uint8Array([1, 2, 3, 4]);

  it("trusts bytes that carry this server's token", () => {
    const token = signSheet(bytes);
    expect(token).toHaveLength(24);
    expect(isTrustedSheet(bytes, token)).toBe(true);
  });

  it("rejects other bytes, bad tokens and missing tokens", () => {
    const token = signSheet(bytes)!;
    expect(isTrustedSheet(new Uint8Array([9, 9, 9]), token)).toBe(false);
    expect(isTrustedSheet(bytes, "x".repeat(24))).toBe(false);
    expect(isTrustedSheet(bytes, token.slice(1))).toBe(false);
    expect(isTrustedSheet(bytes, undefined)).toBe(false);
  });

  it("signs nothing and trusts nothing without a key", () => {
    const token = signSheet(bytes)!;
    delete process.env.MODEL_API_KEY;
    expect(signSheet(bytes)).toBeNull();
    expect(isTrustedSheet(bytes, token)).toBe(false);
  });
});
