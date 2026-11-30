import { describe, expect, it } from "vitest";
import { sessionCookieName } from "./cookieName";

describe("sessionCookieName", () => {
  it("uses the __Host- prefix in production", () => {
    expect(sessionCookieName(true)).toBe("__Host-comimo_session");
  });

  it("uses a plain name outside production, where HTTP is allowed", () => {
    expect(sessionCookieName(false)).toBe("comimo_session");
  });
});
