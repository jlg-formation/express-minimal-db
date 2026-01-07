import express from "express";
import { log } from "./middlewares/log.js";
import { api } from "./middlewares/api.js";
import { loadEnv } from "./config/env.js";
import { readStorageMode } from "./config/storageMode.js";

const port = 3000;
const publicDir = "./public";
const app = express();

loadEnv();

const storageMode = readStorageMode();

app.use(log());

app.use("/api", api());

app.get("/hello", (req, res) => {
  res.send("Hello World...");
});

app.use(express.static(publicDir));

app.listen(port, () => {
  console.log(
    `Serveur démarré sur le port ${port} (stockage : ${storageMode})`
  );
});
