import type { RequestHandler } from "express";
import { deleteSession, getSession } from "../auth/sessionStore.js";
import { SESSION_COOKIE_NAME } from "../auth/constants.js";
import { getSessionCookieOptions } from "../auth/sessionCookie.js";
import { getUserAccountById } from "../auth/userStore.js";
import { getCookie } from "../utils/cookies.js";
import { sendError } from "../utils/apiError.js";

type RequireAuthOptions = {
  /** If true, clears the `sid` cookie when it is invalid/expired. */
  clearCookieOnFail?: boolean;
};

export const requireAuth = (
  options: RequireAuthOptions = {}
): RequestHandler => {
  const clearCookieOnFail = options.clearCookieOnFail ?? true;

  return (req, res, next) => {
    const sid = getCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    if (!sid) {
      if (clearCookieOnFail) {
        res.clearCookie(SESSION_COOKIE_NAME, getSessionCookieOptions());
      }
      sendError(res, 401, "UNAUTHENTICATED");
      return;
    }

    const session = getSession(sid);
    if (!session) {
      if (clearCookieOnFail) {
        res.clearCookie(SESSION_COOKIE_NAME, getSessionCookieOptions());
      }
      sendError(res, 401, "UNAUTHENTICATED");
      return;
    }

    const account = getUserAccountById(session.userId);
    if (!account) {
      deleteSession(sid);
      if (clearCookieOnFail) {
        res.clearCookie(SESSION_COOKIE_NAME, getSessionCookieOptions());
      }
      sendError(res, 401, "UNAUTHENTICATED");
      return;
    }

    req.user = {
      id: account.id,
      email: account.email,
      displayName: account.displayName,
    };

    next();
  };
};
