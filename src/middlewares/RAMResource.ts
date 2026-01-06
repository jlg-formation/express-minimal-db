import { json, Router } from "express";
import { New } from "../types/New.js";
import { ResourceItem } from "../types/ResourceItem.js";
import { randomUUID } from "node:crypto";

export const RAMResource = <T extends ResourceItem>(name: string) => {
  const storage: T[] = [];
  const app = Router();

  app.get("/", (req, res) => {
    res.json(storage);
  });

  app.use(json());

  app.post("/", (req, res) => {
    const newItem: New<T> = req.body;
    const item = { ...newItem, id: randomUUID() } as T;
    storage.push(item);
    res.json(item);
  });
  return app;
};
