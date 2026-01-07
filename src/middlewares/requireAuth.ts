import type { RequestHandler } from "express";
import {
  deleteSession,
  getSession,
  getUserAccountById,
} from "../auth/storeSelector.js";
import { SESSION_COOKIE_NAME } from "../auth/constants.js";
import { getSessionCookieOptions } from "../auth/sessionCookie.js";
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

  return async (req, res, next) => {
    const sid = getCookie(req.headers.cookie, SESSION_COOKIE_NAME);
    if (!sid) {
      if (clearCookieOnFail) {
        res.clearCookie(SESSION_COOKIE_NAME, getSessionCookieOptions());
      }
      sendError(res, 401, "UNAUTHENTICATED");
      return;
    }

    const session = await getSession(sid);
    if (!session) {
      if (clearCookieOnFail) {
        res.clearCookie(SESSION_COOKIE_NAME, getSessionCookieOptions());
      }
      sendError(res, 401, "UNAUTHENTICATED");
      return;
    }

    const account = await getUserAccountById(session.userId);
    if (!account) {
      await deleteSession(sid);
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
