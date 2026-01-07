import { randomUUID } from "node:crypto";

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

const sessions = new Map<string, Session>();

export const createSession = (
  userId: string,
  options: CreateSessionOptions = {}
): Promise<Session> => {
  const sessionId = randomUUID();

  const ttlMs = options.ttlMs ?? readDefaultTtlMs();
  const expiresAt =
    Number.isFinite(ttlMs) && ttlMs > 0 ? Date.now() + ttlMs : undefined;

  const session: Session = { sessionId, userId, expiresAt };
  sessions.set(sessionId, session);
  return Promise.resolve(session);
};

export const getSession = (sessionId: string): Session | null => {
  const session = sessions.get(sessionId);
  if (!session) return null;

  if (session.expiresAt !== undefined && session.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return null;
  }

  return session;
};

export const deleteSession = (sessionId: string): void => {
  sessions.delete(sessionId);
};
