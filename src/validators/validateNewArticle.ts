import { New } from "../types/New.js";
import { Article } from "../types/Article.js";

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: string[] };

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

export const validateNewArticle = (
  body: unknown
): ValidationResult<New<Article>> => {
  const errors: string[] = [];

  if (!isPlainObject(body)) {
    return { ok: false, errors: ["Body must be a JSON object"] };
  }

  if ("id" in body) {
    errors.push("id is not allowed");
  }

  let safeName: string | undefined;
  const name = body.name;
  if (typeof name !== "string" || name.trim().length === 0) {
    errors.push("name must be a non-empty string");
  } else {
    safeName = name.trim();
  }

  let safePrice: number | undefined;
  const price = body.price;
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    errors.push("price must be a number >= 0");
  } else {
    safePrice = price;
  }

  let safeQty: number | undefined;
  const qty = body.qty;
  if (
    typeof qty !== "number" ||
    !Number.isFinite(qty) ||
    !Number.isInteger(qty) ||
    qty < 0
  ) {
    errors.push("qty must be an integer >= 0");
  } else {
    safeQty = qty;
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  if (
    safeName === undefined ||
    safePrice === undefined ||
    safeQty === undefined
  ) {
    return { ok: false, errors: ["Validation failed"] };
  }

  return {
    ok: true,
    value: {
      name: safeName,
      price: safePrice,
      qty: safeQty,
    },
  };
};
