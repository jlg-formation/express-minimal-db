import {
  randomUUID,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { getMariaDbPool } from "../config/db.js";

const scrypt = promisify(scryptCallback);

export type UserAccount = {
  id: string;
  email: string;
  displayName: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: number;
};

export type CreateUserAccountResult =
  | { ok: true; account: UserAccount }
  | { ok: false; error: "EMAIL_ALREADY_EXISTS" };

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

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

const hashPassword = async (
  password: string
): Promise<{ salt: string; hash: string }> => {
  const saltBytes = randomBytes(16);
  const hashBytes = (await scrypt(password, saltBytes, 64)) as Buffer;

  return {
    salt: saltBytes.toString("base64"),
    hash: hashBytes.toString("base64"),
  };
};

export const createUserAccount = async (input: {
  email: string;
  displayName: string;
  password: string;
}): Promise<CreateUserAccountResult> => {
  const pool = getMariaDbPool();
  const emailKey = normalizeEmail(input.email);

  try {
    // Vérifie unicité par email.
    const existing = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [input.email.trim()]
    );
    const row = Array.isArray(existing) ? existing[0] : undefined;
    if (row) {
      return { ok: false, error: "EMAIL_ALREADY_EXISTS" };
    }

    const { salt, hash } = await hashPassword(input.password);

    const account: UserAccount = {
      id: randomUUID(),
      email: input.email.trim(),
      displayName: input.displayName.trim(),
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: Date.now(),
    };

    await pool.query(
      "INSERT INTO users (id, email, displayName, passwordSalt, passwordHash, createdAt) VALUES (?, ?, ?, ?, ?, ?)",
      [
        account.id,
        account.email,
        account.displayName,
        account.passwordSalt,
        account.passwordHash,
        account.createdAt,
      ]
    );

    return { ok: true, account };
  } catch (err: unknown) {
    // Filet de sécurité: si l'unicité email est violée lors de l'INSERT.
    const message = err instanceof Error ? err.message : String(err);
    if (/duplicate/i.test(message) || /unique/i.test(message)) {
      return { ok: false, error: "EMAIL_ALREADY_EXISTS" };
    }
    // Par convention, les middlewares traduiront les erreurs en 500.
    throw err;
  }
};

export const getUserAccountByEmail = async (
  email: string
): Promise<UserAccount | null> => {
  const pool = getMariaDbPool();
  const rows = await pool.query(
    "SELECT id, email, displayName, passwordSalt, passwordHash, createdAt FROM users WHERE email = ? LIMIT 1",
    [email.trim()]
  );
  const row = Array.isArray(rows) ? rows[0] : undefined;
  if (!row || typeof row !== "object") return null;
  const anyRow = row as Record<string, unknown>;

  const id = anyRow.id;
  const rEmail = anyRow.email;
  const displayName = anyRow.displayName;
  const passwordSalt = anyRow.passwordSalt;
  const passwordHash = anyRow.passwordHash;
  const createdAt = coerceNumber(anyRow.createdAt);

  if (
    typeof id !== "string" ||
    typeof rEmail !== "string" ||
    typeof displayName !== "string" ||
    typeof passwordSalt !== "string" ||
    typeof passwordHash !== "string" ||
    createdAt === null
  ) {
    return null;
  }

  return {
    id,
    email: rEmail,
    displayName,
    passwordSalt,
    passwordHash,
    createdAt,
  };
};

export const getUserAccountById = async (
  id: string
): Promise<UserAccount | null> => {
  const pool = getMariaDbPool();
  const rows = await pool.query(
    "SELECT id, email, displayName, passwordSalt, passwordHash, createdAt FROM users WHERE id = ? LIMIT 1",
    [id]
  );
  const row = Array.isArray(rows) ? rows[0] : undefined;
  if (!row || typeof row !== "object") return null;
  const anyRow = row as Record<string, unknown>;

  const rId = anyRow.id;
  const email = anyRow.email;
  const displayName = anyRow.displayName;
  const passwordSalt = anyRow.passwordSalt;
  const passwordHash = anyRow.passwordHash;
  const createdAt = coerceNumber(anyRow.createdAt);

  if (
    typeof rId !== "string" ||
    typeof email !== "string" ||
    typeof displayName !== "string" ||
    typeof passwordSalt !== "string" ||
    typeof passwordHash !== "string" ||
    createdAt === null
  ) {
    return null;
  }

  return {
    id: rId,
    email,
    displayName,
    passwordSalt,
    passwordHash,
    createdAt,
  };
};

export const verifyPassword = async (
  password: string,
  account: Pick<UserAccount, "passwordSalt" | "passwordHash">
): Promise<boolean> => {
  try {
    const saltBytes = Buffer.from(account.passwordSalt, "base64");
    const expectedHashBytes = Buffer.from(account.passwordHash, "base64");
    const computedHashBytes = (await scrypt(password, saltBytes, 64)) as Buffer;

    if (expectedHashBytes.length !== computedHashBytes.length) {
      return false;
    }

    return timingSafeEqual(expectedHashBytes, computedHashBytes);
  } catch {
    return false;
  }
};
