import express, { type Express } from "express";
import { log } from "./middlewares/log.js";
import { api } from "./middlewares/api.js";

export type CreateAppOptions = {
  publicDir?: string;
  enableLogger?: boolean;
};

export const createApp = (options: CreateAppOptions = {}): Express => {
  const publicDir = options.publicDir ?? "./public";
  const enableLogger = options.enableLogger ?? true;

  const app = express();

  if (enableLogger) {
    app.use(log());
  }

  app.use("/api", api());

  app.get("/hello", (req, res) => {
    res.send("Hello World...");
  });

  app.use(express.static(publicDir));

  return app;
};
