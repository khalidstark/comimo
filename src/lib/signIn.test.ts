import { describe, expect, it } from "vitest";
import { SIGN_IN_ERROR, needsSignIn } from "./signIn";

describe("needsSignIn", () => {
  it("recognises the expired-session message", () => {
    expect(needsSignIn(SIGN_IN_ERROR)).toBe(true);
  });

  it("is false for other messages and for missing ones", () => {
    expect(needsSignIn("Something else went wrong")).toBe(false);
    expect(needsSignIn("")).toBe(false);
    expect(needsSignIn(null)).toBe(false);
    expect(needsSignIn(undefined)).toBe(false);
  });
});
