import { json, Router } from "express";
import { New } from "../types/New.js";
import { ResourceItem } from "../types/ResourceItem.js";
import { randomUUID } from "node:crypto";

export const RAMResource = <T extends ResourceItem>(name: string) => {
  let storage: T[] = [{ id: "234", name: "Truc" }] as unknown as T[];
  const app = Router();

  app.get("/", (req, res) => {
    res.json(storage);
  });

  app.get("/:id", (req, res) => {
    const id = req.params.id;
    const item = storage.find((r) => r.id === id);
    if (item === undefined) {
      res.status(404).end();
      return;
    }
    res.json(item);
  });

  app.use(json());

  app.post("/", (req, res) => {
    const newItem: New<T> = req.body;
    const item = { ...newItem, id: randomUUID() } as T;
    storage.push(item);
    res.json(item);
  });

  app.delete("/:id", (req, res) => {
    const id = req.params.id;
    storage = storage.filter((r) => r.id !== id);
    res.status(204).end();
  });
  return app;
};
