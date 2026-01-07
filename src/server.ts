import { loadEnv } from "./config/env.js";
import { readStorageMode } from "./config/storageMode.js";
import { readServerConfig } from "./config/server.js";
import { createApp } from "./app.js";
import { pathToFileURL } from "node:url";
import type { Server } from "node:http";

export const startServer = (options?: {
  port?: number;
  host?: string;
  enableLogger?: boolean;
}): Server => {
  loadEnv();

  const serverConfig = readServerConfig();
  const storageMode = readStorageMode();

  const port = options?.port ?? serverConfig.port;
  const host = options?.host ?? serverConfig.host;

  const app = createApp({ enableLogger: options?.enableLogger ?? true });

  if (host) {
    return app.listen(port, host, () => {
      console.log(
        `Serveur démarré sur ${host}:${port} (stockage : ${storageMode})`
      );
    });
  }

  return app.listen(port, () => {
    console.log(
      `Serveur démarré sur le port ${port} (stockage : ${storageMode})`
    );
  });
};

const isEntrypoint =
  import.meta.url === pathToFileURL(process.argv[1] ?? "").href;

if (isEntrypoint) {
  startServer();
}
