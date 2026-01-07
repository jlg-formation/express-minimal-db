import express from "express";
import { log } from "./middlewares/log.js";
import { api } from "./middlewares/api.js";
import { loadEnv } from "./config/env.js";
import { readStorageMode } from "./config/storageMode.js";
import { readServerConfig } from "./config/server.js";

const publicDir = "./public";
const app = express();

loadEnv();

const serverConfig = readServerConfig();
const storageMode = readStorageMode();

app.use(log());

app.use("/api", api());

app.get("/hello", (req, res) => {
  res.send("Hello World...");
});

app.use(express.static(publicDir));

if (serverConfig.host) {
  app.listen(serverConfig.port, serverConfig.host, () => {
    console.log(
      `Serveur démarré sur ${serverConfig.host}:${serverConfig.port} (stockage : ${storageMode})`
    );
  });
} else {
  app.listen(serverConfig.port, () => {
    console.log(
      `Serveur démarré sur le port ${serverConfig.port} (stockage : ${storageMode})`
    );
  });
}
