import type { CookieOptions } from "express";

export const getSessionCookieOptions = (): CookieOptions => {
  const secure = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
  };
};
