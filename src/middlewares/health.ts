import { Router } from "express";

export const health = () => {
  const app = Router();
  app.get("/health", (req, res) => {
    const storageMode = process.env.STORAGE_MODE ?? "RAM";
    res.status(200).json({ status: "ok", storageMode });
  });
  return app;
};
