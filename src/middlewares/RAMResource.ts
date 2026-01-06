import { Router } from "express";

export interface RAMResourceOptions {}

export const RAMResource = (name: string, options: RAMResourceOptions) => {
  const app = Router();

  app.get("/", (req, res) => {
    res.json([]);
  });
  return app;
};
