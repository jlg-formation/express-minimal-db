import { Router } from "express";
import { Article } from "../types/Article.js";
import { validateNewArticle } from "../validators/validateNewArticle.js";
import { readStorageMode } from "../config/storageMode.js";
import { auth } from "./auth.js";
import { health } from "./health.js";
import { requireAuth } from "./requireAuth.js";
import { resource } from "./resource.js";

export const api = () => {
  const app = Router();
  app.use(health());

  const storageMode = readStorageMode();
  if (storageMode === "MARIADB") {
    throw new Error(
      "STORAGE_MODE=MARIADB est sélectionné, mais le stockage MariaDB n'est pas encore implémenté (voir TODO S02)."
    );
  }

  app.use("/auth", auth());

  const articleResource = resource<Article>(
    "Article",
    {
      type: "RAM",
    },
    {
      validateNew: validateNewArticle,
    }
  );

  app.use("/articles", requireAuth(), articleResource);
  return app;
};
