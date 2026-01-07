import { json, Router } from "express";
import { randomUUID } from "node:crypto";
import { New } from "../types/New.js";
import { ResourceItem } from "../types/ResourceItem.js";
import { sendError } from "../utils/apiError.js";

export type ValidateNew<T extends ResourceItem> = (
  body: unknown
) => { ok: true; value: New<T> } | { ok: false; errors: string[] };

export const RAMResource = <T extends ResourceItem>(
  name: string,
  options?: { validateNew?: ValidateNew<T> }
) => {
  let storage: T[] = [];
  const app = Router();

  app.get("/", (req, res) => {
    res.json(storage);
  });

  app.get("/:id", (req, res) => {
    const id = req.params.id;
    const item = storage.find((r) => r.id === id);
    if (item === undefined) {
      sendError(res, 404, "NOT_FOUND");
      return;
    }
    res.json(item);
  });

  app.use(json());

  app.post("/", (req, res) => {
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
    const item = { ...newItem, id: randomUUID() } as T;
    storage.push(item);
    res.status(201).json(item);
  });

  app.delete("/:id", (req, res) => {
    const id = req.params.id;
    storage = storage.filter((r) => r.id !== id);
    res.status(204).end();
  });
  return app;
};
