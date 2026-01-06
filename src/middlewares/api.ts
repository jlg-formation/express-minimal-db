import { Router } from "express";
import { resource } from "./resource.js";
import { User } from "../types/User.js";
import { validateNewUser } from "../validators/validateNewUser.js";
import { requireAuth } from "./requireAuth.js";
import { health } from "./health.js";
import { auth } from "./auth.js";

export const api = () => {
  const app = Router();
  app.use(health());

  app.use("/auth", auth());

  const usersResource = resource<User>(
    "User",
    {
      type: "RAM",
    },
    {
      validateNew: validateNewUser,
    }
  );

  const users = Router();

  // A06: protect only the users list (GET /api/users)
  users.get("/", requireAuth(), usersResource);
  // Everything else stays unchanged (GET /:id, POST /, DELETE /:id, ...)
  users.use(usersResource);

  app.use("/users", users);
  return app;
};
