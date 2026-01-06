import { Router } from "express";
import { randomUUID } from "node:crypto";
import { resource } from "./resource.js";
import { User } from "../types/User.js";
import { validateNewUser } from "../validators/validateNewUser.js";

export const api = () => {
  const app = Router();

  app.get("/health", (req, res) => {
    const storageMode = process.env.STORAGE_MODE ?? "RAM";
    res.status(200).json({ status: "ok", storageMode });
  });

  app.use(
    "/users",
    resource<User>(
      "User",
      {
        type: "RAM",
      },
      {
        validateNew: validateNewUser,
      }
    )
  );
  return app;
};
