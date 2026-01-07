import { Router } from "express";
import { readStorageMode } from "../config/storageMode.js";

export const health = () => {
  const app = Router();
  const storageMode = readStorageMode();
  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", storageMode });
  });
  return app;
};
