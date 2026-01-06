import { json, Router } from "express";
import { resource } from "./resource.js";
import { User } from "../types/User.js";
import { validateNewUser } from "../validators/validateNewUser.js";
import {
  createUserAccount,
  getUserAccountByEmail,
  verifyPassword,
} from "../auth/userStore.js";
import { createSession, deleteSession } from "../auth/sessionStore.js";

export const api = () => {
  const app = Router();

  const SESSION_COOKIE_NAME = "sid";

  app.get("/health", (req, res) => {
    const storageMode = process.env.STORAGE_MODE ?? "RAM";
    res.status(200).json({ status: "ok", storageMode });
  });

  const isPlainObject = (value: unknown): value is Record<string, unknown> => {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  };

  const getCookie = (
    cookieHeader: string | undefined,
    name: string
  ): string | null => {
    if (!cookieHeader) return null;

    const parts = cookieHeader.split(";");
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.length === 0) continue;

      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) continue;

      const key = trimmed.slice(0, eqIndex).trim();
      if (key !== name) continue;

      const rawValue = trimmed.slice(eqIndex + 1);
      try {
        return decodeURIComponent(rawValue);
      } catch {
        return rawValue;
      }
    }

    return null;
  };

  const validateRegisterBody = (body: unknown) => {
    const errors: string[] = [];

    if (!isPlainObject(body)) {
      return { ok: false as const, errors: ["Body must be a JSON object"] };
    }

    if ("id" in body) errors.push("id is not allowed");

    const email = body.email;
    const displayName = body.displayName;
    const password = body.password;

    const safeEmail =
      typeof email === "string" &&
      email.trim().length > 0 &&
      email.includes("@") &&
      !email.includes(" ")
        ? email.trim()
        : undefined;
    if (!safeEmail) errors.push("email must be a valid email string");

    const safeDisplayName =
      typeof displayName === "string" && displayName.trim().length > 0
        ? displayName.trim()
        : undefined;
    if (!safeDisplayName) errors.push("displayName must be a non-empty string");

    const safePassword =
      typeof password === "string" && password.length > 0
        ? password
        : undefined;
    if (!safePassword) errors.push("password must be a non-empty string");

    if (errors.length > 0) {
      return { ok: false as const, errors };
    }

    if (!safeEmail || !safeDisplayName || !safePassword) {
      return { ok: false as const, errors: ["Validation failed"] };
    }

    return {
      ok: true as const,
      value: {
        email: safeEmail,
        displayName: safeDisplayName,
        password: safePassword,
      },
    };
  };

  app.post("/auth/register", json(), async (req, res) => {
    const validation = validateRegisterBody(req.body as unknown);
    if (!validation.ok) {
      res
        .status(400)
        .json({ error: "VALIDATION_ERROR", details: validation.errors });
      return;
    }

    try {
      const result = await createUserAccount(validation.value);
      if (!result.ok) {
        res.status(409).json({ error: result.error });
        return;
      }

      res.status(201).json({
        id: result.account.id,
        email: result.account.email,
        displayName: result.account.displayName,
      });
    } catch {
      res.status(500).json({ error: "INTERNAL_ERROR" });
    }
  });

  const validateLoginBody = (body: unknown) => {
    const errors: string[] = [];

    if (!isPlainObject(body)) {
      return { ok: false as const, errors: ["Body must be a JSON object"] };
    }

    const email = body.email;
    const password = body.password;

    const safeEmail =
      typeof email === "string" &&
      email.trim().length > 0 &&
      email.includes("@") &&
      !email.includes(" ")
        ? email.trim()
        : undefined;
    if (!safeEmail) errors.push("email must be a valid email string");

    const safePassword =
      typeof password === "string" && password.length > 0
        ? password
        : undefined;
    if (!safePassword) errors.push("password must be a non-empty string");

    if (errors.length > 0) {
      return { ok: false as const, errors };
    }

    if (!safeEmail || !safePassword) {
      return { ok: false as const, errors: ["Validation failed"] };
    }

    return {
      ok: true as const,
      value: {
        email: safeEmail,
        password: safePassword,
      },
    };
  };

  app.post("/auth/login", json(), async (req, res) => {
    const validation = validateLoginBody(req.body as unknown);
    if (!validation.ok) {
      res
        .status(400)
        .json({ error: "VALIDATION_ERROR", details: validation.errors });
      return;
    }

    try {
      const account = getUserAccountByEmail(validation.value.email);
      if (!account) {
        res.status(401).json({ error: "INVALID_CREDENTIALS" });
        return;
      }

      const ok = await verifyPassword(validation.value.password, account);
      if (!ok) {
        res.status(401).json({ error: "INVALID_CREDENTIALS" });
        return;
      }

      const existingSid = getCookie(req.headers.cookie, SESSION_COOKIE_NAME);
      if (existingSid) {
        deleteSession(existingSid);
      }

      const session = createSession(account.id);

      const secure = process.env.NODE_ENV === "production";
      const maxAge =
        session.expiresAt !== undefined
          ? Math.max(0, session.expiresAt - Date.now())
          : undefined;

      res.cookie(SESSION_COOKIE_NAME, session.sessionId, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        ...(maxAge !== undefined ? { maxAge } : {}),
      });

      res.status(200).json({
        id: account.id,
        email: account.email,
        displayName: account.displayName,
      });
    } catch {
      res.status(500).json({ error: "INTERNAL_ERROR" });
    }
  });

  app.post("/auth/logout", (req, res) => {
    try {
      const sid = getCookie(req.headers.cookie, SESSION_COOKIE_NAME);
      if (sid) {
        deleteSession(sid);
      }

      res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
      res.status(204).end();
    } catch {
      res.status(500).json({ error: "INTERNAL_ERROR" });
    }
  });

  app.use(
    "/users",
    resource<User>(
      "User",
      {
        type: "RAM",
      },
      {
        validateNew: validateNewUser,
      }
    )
  );
  return app;
};
