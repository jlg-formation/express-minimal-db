import { New } from "../types/New.js";
import { User } from "../types/User.js";

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: string[] };

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

export const validateNewUser = (body: unknown): ValidationResult<New<User>> => {
  const errors: string[] = [];

  if (!isPlainObject(body)) {
    return { ok: false, errors: ["Body must be a JSON object"] };
  }

  if ("id" in body) {
    errors.push("id is not allowed");
  }
  if ("isAdmin" in body) {
    errors.push("isAdmin is not allowed");
  }

  let safeDisplayName: string | undefined;
  const displayName = body.displayName;
  if (typeof displayName !== "string" || displayName.trim().length === 0) {
    errors.push("displayName must be a non-empty string");
  } else {
    safeDisplayName = displayName.trim();
  }

  let safeEmail: string | undefined;
  const email = body.email;
  if (
    typeof email !== "string" ||
    email.trim().length === 0 ||
    !email.includes("@") ||
    email.includes(" ")
  ) {
    errors.push("email must be a valid email string");
  } else {
    safeEmail = email.trim();
  }

  let safeLevel: number | undefined;
  const level = body.level;
  if (
    typeof level !== "number" ||
    !Number.isFinite(level) ||
    !Number.isInteger(level) ||
    level < 0
  ) {
    errors.push("level must be an integer >= 0");
  } else {
    safeLevel = level;
  }

  let safeBirthday: string | undefined;
  const birthday = body.birthday;
  if (typeof birthday !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
    errors.push("birthday must be a string in YYYY-MM-DD format");
  } else if (Number.isNaN(Date.parse(`${birthday}T00:00:00Z`))) {
    errors.push("birthday must be a valid date");
  } else {
    safeBirthday = birthday;
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  if (
    safeDisplayName === undefined ||
    safeEmail === undefined ||
    safeLevel === undefined ||
    safeBirthday === undefined
  ) {
    return { ok: false, errors: ["Validation failed"] };
  }

  return {
    ok: true,
    value: {
      displayName: safeDisplayName,
      email: safeEmail,
      level: safeLevel,
      birthday: safeBirthday,
    },
  };
};
