import {
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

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

const usersByEmail = new Map<string, UserAccount>();
const usersById = new Map<string, UserAccount>();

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
  const emailKey = normalizeEmail(input.email);

  if (usersByEmail.has(emailKey)) {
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

  usersByEmail.set(emailKey, account);
  usersById.set(account.id, account);
  return { ok: true, account };
};

export const getUserAccountByEmail = (email: string): UserAccount | null => {
  return usersByEmail.get(normalizeEmail(email)) ?? null;
};

export const getUserAccountById = (id: string): UserAccount | null => {
  return usersById.get(id) ?? null;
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
