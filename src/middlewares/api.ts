import { Router } from "express";
import { resource } from "./resource.js";

export const api = () => {
  const app = Router();

  app.use("/users", resource("User", { type: "RAM" }));
  return app;
};
