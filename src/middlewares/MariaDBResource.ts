import { json, Router } from "express";
import { randomUUID } from "node:crypto";
import { getMariaDbPool } from "../config/db.js";
import type { New } from "../types/New.js";
import type { ResourceItem } from "../types/ResourceItem.js";
import { sendError } from "../utils/apiError.js";
import type { ValidateNew } from "./RAMResource.js";
import type { Article } from "../types/Article.js";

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

const toArticle = (row: unknown): Article | null => {
  if (!row || typeof row !== "object") return null;
  const anyRow = row as Record<string, unknown>;

  const id = anyRow.id;
  const name = anyRow.name;
  const price = anyRow.price;
  const qty = anyRow.qty;

  if (typeof id !== "string" || id.trim().length === 0) return null;
  if (typeof name !== "string" || name.trim().length === 0) return null;

  const safePrice = coerceNumber(price);
  const safeQty = coerceNumber(qty);
  if (safePrice === null || safeQty === null) return null;

  if (!Number.isInteger(safeQty) || safeQty < 0) return null;
  if (safePrice < 0) return null;

  return {
    id,
    name,
    price: safePrice,
    qty: safeQty,
  };
};

export const MariaDBResource = <T extends ResourceItem>(
  name: string,
  options?: { validateNew?: ValidateNew<T> }
) => {
  if (name !== "Article") {
    throw new Error(
      `MariaDBResource n'est implémenté que pour la ressource Article (reçu: ${name}).`
    );
  }

  const tableName = "articles";
  const pool = getMariaDbPool();
  const app = Router();

  app.get("/", async (req, res) => {
    try {
      const rows = await pool.query(
        `SELECT id, name, price, qty FROM ${tableName}`
      );
      const items = (Array.isArray(rows) ? rows : []).map((r) => toArticle(r));

      if (items.some((it) => it === null)) {
        sendError(res, 500, "INTERNAL_ERROR");
        return;
      }

      res.json(items as unknown as T[]);
    } catch {
      sendError(res, 500, "INTERNAL_ERROR");
    }
  });

  app.get("/:id", async (req, res) => {
    try {
      const id = req.params.id;
      const rows = await pool.query(
        `SELECT id, name, price, qty FROM ${tableName} WHERE id = ? LIMIT 1`,
        [id]
      );

      const row = Array.isArray(rows) ? rows[0] : undefined;
      if (!row) {
        sendError(res, 404, "NOT_FOUND");
        return;
      }

      const item = toArticle(row);
      if (!item) {
        sendError(res, 500, "INTERNAL_ERROR");
        return;
      }

      res.json(item as unknown as T);
    } catch {
      sendError(res, 500, "INTERNAL_ERROR");
    }
  });

  app.use(json());

  app.post("/", async (req, res) => {
    let newItem: New<T>;
    if (options?.validateNew) {
      const result = options.validateNew(req.body as unknown);
      if (!result.ok) {
        sendError(res, 400, "VALIDATION_ERROR", result.errors);
        return;
      }
      newItem = result.value;
    } else {
      newItem = req.body as New<T>;
    }

    try {
      const id = randomUUID();
      const anyItem = newItem as unknown as Record<string, unknown>;

      const nameValue = anyItem.name;
      const priceValue = anyItem.price;
      const qtyValue = anyItem.qty;

      if (typeof nameValue !== "string") {
        sendError(res, 400, "VALIDATION_ERROR", ["name must be a string"]);
        return;
      }

      const safePrice = coerceNumber(priceValue);
      const safeQty = coerceNumber(qtyValue);
      if (safePrice === null || safeQty === null) {
        sendError(res, 400, "VALIDATION_ERROR", ["price/qty must be numbers"]);
        return;
      }

      await pool.query(
        `INSERT INTO ${tableName} (id, name, price, qty) VALUES (?, ?, ?, ?)`,
        [id, nameValue, safePrice, safeQty]
      );

      res.status(201).json({
        ...(newItem as object),
        id,
        price: safePrice,
        qty: safeQty,
      });
    } catch {
      sendError(res, 500, "INTERNAL_ERROR");
    }
  });

  app.delete("/:id", async (req, res) => {
    try {
      const id = req.params.id;
      await pool.query(`DELETE FROM ${tableName} WHERE id = ?`, [id]);
      res.status(204).end();
    } catch {
      sendError(res, 500, "INTERNAL_ERROR");
    }
  });

  return app;
};
