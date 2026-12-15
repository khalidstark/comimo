import { beforeEach, describe, expect, it, vi } from "vitest";

const set = vi.fn();
vi.mock("next/headers", () => ({ cookies: async () => ({ set }) }));

import { clearSessionCookie, setSessionCookie } from "./cookie";
import { sessionCookieName, sessionCookieOptions } from "./session";

beforeEach(() => set.mockClear());

describe("session cookie", () => {
  it("sets the session id with the session options", async () => {
    await setSessionCookie("abc123");
    expect(set).toHaveBeenCalledWith(sessionCookieName(), "abc123", sessionCookieOptions());
  });

  it("clears the cookie with the same attributes and no lifetime", async () => {
    await clearSessionCookie();
    expect(set).toHaveBeenCalledWith(sessionCookieName(), "", { ...sessionCookieOptions(), maxAge: 0 });
  });
});
