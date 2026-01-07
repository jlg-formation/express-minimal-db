import { randomUUID } from "node:crypto";
import { getMariaDbPool } from "../config/db.js";

export type Session = {
  sessionId: string;
  userId: string;
  expiresAt?: number;
};

export type CreateSessionOptions = {
  /** Override TTL for this session (in ms). If <= 0, no expiration is set. */
  ttlMs?: number;
};

const DEFAULT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const readDefaultTtlMs = (): number => {
  const raw = process.env.SESSION_TTL_MS;
  if (raw === undefined) return DEFAULT_SESSION_TTL_MS;

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_SESSION_TTL_MS;

  return parsed;
};

const coerceNumber = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim().length > 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  if (typeof value === "bigint") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

export const createSession = (
  userId: string,
  options: CreateSessionOptions = {}
): Session => {
  const pool = getMariaDbPool();
  const sessionId = randomUUID();

  const ttlMs = options.ttlMs ?? readDefaultTtlMs();
  const expiresAt =
    Number.isFinite(ttlMs) && ttlMs > 0 ? Date.now() + ttlMs : undefined;

  const session: Session = { sessionId, userId, expiresAt };

  // INSERT asynchrone, mais l'appel retourne tout de suite comme en RAM.
  // Les middlewares n'attendent pas la persistance pour poser le cookie.
  void pool.query(
    "INSERT INTO sessions (sessionId, userId, expiresAt) VALUES (?, ?, ?)",
    [sessionId, userId, expiresAt ?? null]
  );

  return session;
};

export const getSession = async (
  sessionId: string
): Promise<Session | null> => {
  const pool = getMariaDbPool();
  const rows = await pool.query(
    "SELECT sessionId, userId, expiresAt FROM sessions WHERE sessionId = ? LIMIT 1",
    [sessionId]
  );
  const row = Array.isArray(rows) ? rows[0] : undefined;
  if (!row || typeof row !== "object") return null;
  const anyRow = row as Record<string, unknown>;

  const sid = anyRow.sessionId;
  const userId = anyRow.userId;
  const expiresAtRaw = coerceNumber(anyRow.expiresAt);

  if (typeof sid !== "string" || typeof userId !== "string") return null;

  const expiresAt = expiresAtRaw === null ? undefined : expiresAtRaw;

  if (expiresAt !== undefined && expiresAt <= Date.now()) {
    // Session expirée: supprimer et retourner null.
    await pool.query("DELETE FROM sessions WHERE sessionId = ?", [sessionId]);
    return null;
  }

  return { sessionId: sid, userId, expiresAt };
};

export const deleteSession = async (sessionId: string): Promise<void> => {
  const pool = getMariaDbPool();
  await pool.query("DELETE FROM sessions WHERE sessionId = ?", [sessionId]);
};
