import { Router } from "express";
import { randomUUID } from "node:crypto";
import { resource } from "./resource.js";
import { User } from "../types/User.js";

export const api = () => {
  const app = Router();

  app.use(
    "/users",
    resource<User>("User", {
      type: "RAM",
      ram: {
        makeId: randomUUID,
        create: (newItem, id) => ({ ...newItem, id }),
      },
    })
  );
  return app;
};
