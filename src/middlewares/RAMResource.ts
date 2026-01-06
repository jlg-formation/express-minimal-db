import { json, Router } from "express";
import { New } from "../types/New.js";
import { ResourceItem } from "../types/ResourceItem.js";

export interface RAMResourceOptions<T extends ResourceItem> {
  makeId: () => T["id"];
  create: (newItem: New<T>, id: T["id"]) => T;
}

export const RAMResource = <T extends ResourceItem>(
  name: string,
  options: RAMResourceOptions<T>
) => {
  const storage: T[] = [];
  const app = Router();

  app.get("/", (req, res) => {
    res.json(storage);
  });

  app.use(json());

  app.post("/", (req, res) => {
    const newItem: New<T> = req.body;
    const item = options.create(newItem, options.makeId());
    storage.push(item);
    res.json(item);
  });
  return app;
};
