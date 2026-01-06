import { Router } from "express";

export const resource = (name: string) => {
  const app = Router();

  app.get("/", (req, res) => {
    res.json({ name });
  });
  return app;
};
