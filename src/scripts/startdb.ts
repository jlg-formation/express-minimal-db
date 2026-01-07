import { createServer } from "node:net";
import { spawnSync } from "node:child_process";
import * as mariadb from "mariadb";
import { loadEnv } from "../config/env.js";
import { readMariaDbConfig } from "../config/db.js";

const CONTAINER_NAME = "express-minimal-db-mariadb";
const VOLUME_NAME = "express-minimal-db-mariadb-data";
const IMAGE = "mariadb:10.6";

type ExecResult = {
  ok: boolean;
  status: number | null;
  stdout: string;
  stderr: string;
  error?: unknown;
};

const execDocker = (args: string[]): ExecResult => {
  try {
    const res = spawnSync("docker", args, {
      encoding: "utf8",
      windowsHide: true,
    });

    return {
      ok: res.status === 0,
      status: res.status,
      stdout: (res.stdout ?? "").toString(),
      stderr: (res.stderr ?? "").toString(),
      ...(res.error ? { error: res.error } : {}),
    };
  } catch (error) {
    return { ok: false, status: null, stdout: "", stderr: "", error };
  }
};

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const isLocalhost = (host: string) => {
  const normalized = host.trim().toLowerCase();
  return normalized === "localhost" || normalized === "127.0.0.1";
};

const isPortFree = async (port: number): Promise<boolean> => {
  return await new Promise<boolean>((resolve) => {
    const server = createServer();

    server.once("error", () => resolve(false));

    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen(port, "127.0.0.1");
  });
};

const getContainerStatus = (): "missing" | "running" | "exited" | "other" => {
  const res = execDocker([
    "inspect",
    "-f",
    "{{.State.Status}}",
    CONTAINER_NAME,
  ]);

  if (!res.ok) return "missing";
  const status = res.stdout.trim();

  if (status === "running") return "running";
  if (status === "exited") return "exited";
  return "other";
};

const waitForMariaDb = async (options: {
  host: string;
  port: number;
  user: string;
  password: string;
  timeoutMs: number;
}) => {
  const startedAt = Date.now();

  while (Date.now() - startedAt < options.timeoutMs) {
    try {
      const conn = await mariadb.createConnection({
        host: options.host,
        port: options.port,
        user: options.user,
        password: options.password,
      });
      try {
        await conn.query("SELECT 1 AS ok");
        await conn.end();
        return;
      } catch {
        await conn.end();
      }
    } catch {
      // ignore, retry
    }

    await sleep(1000);
  }

  throw new Error(
    `MariaDB ne répond pas après ${Math.round(options.timeoutMs / 1000)}s. ` +
      `Consultez les logs: docker logs ${CONTAINER_NAME}`
  );
};

const fail = (message: string, hint?: string) => {
  console.error(`startdb: ${message}`);
  if (hint) console.error(hint);
  process.exitCode = 1;
};

const main = async () => {
  loadEnv();

  const config = readMariaDbConfig();

  if (!isLocalhost(config.host)) {
    throw new Error(
      `DB_HOST=${config.host} n'est pas supporté par startdb (Docker local). ` +
        "Utiliser DB_HOST=localhost."
    );
  }

  // Vérifie Docker.
  const version = execDocker(["--version"]);
  if (!version.ok) {
    const hint =
      "Action: installez Docker Desktop et assurez-vous que la commande `docker` est disponible dans le PATH.";
    throw new Error(`Docker est introuvable. ${hint}`);
  }

  const info = execDocker(["info"]);
  if (!info.ok) {
    throw new Error(
      "Docker semble installé mais le daemon n'est pas accessible. " +
        "Action: démarrez Docker Desktop, puis réessayez."
    );
  }

  const status = getContainerStatus();

  if (status === "running") {
    console.log(`OK: conteneur déjà démarré: ${CONTAINER_NAME}`);
    return;
  }

  if (status === "exited" || status === "other") {
    const start = execDocker(["start", CONTAINER_NAME]);
    if (!start.ok) {
      const stderr = start.stderr.trim();
      throw new Error(
        `Impossible de redémarrer le conteneur existant (${CONTAINER_NAME}).` +
          (stderr ? ` Détail: ${stderr}` : "")
      );
    }

    console.log(`OK: conteneur démarré: ${CONTAINER_NAME}`);
    await waitForMariaDb({
      host: "127.0.0.1",
      port: config.port,
      user: config.user,
      password: config.password,
      timeoutMs: 30_000,
    });
    console.log("OK: MariaDB prête");
    return;
  }

  // status === missing
  const free = await isPortFree(config.port);
  if (!free) {
    throw new Error(
      `Le port DB_PORT=${config.port} est déjà utilisé. ` +
        "Action: changez DB_PORT (ex: 3307) ou libérez le port."
    );
  }

  const volume = execDocker(["volume", "create", VOLUME_NAME]);
  if (!volume.ok) {
    throw new Error(
      "Impossible de créer le volume Docker. " +
        "Action: vérifiez que Docker Desktop est opérationnel."
    );
  }

  const env: string[] = [];

  // Toujours définir un mot de passe root: requis par l'image officielle.
  env.push("-e", `MARIADB_ROOT_PASSWORD=${config.password}`);
  env.push("-e", `MARIADB_DATABASE=${config.database}`);

  // Si DB_USER n'est pas root, créer l'utilisateur correspondant.
  if (config.user.trim().toLowerCase() !== "root") {
    env.push("-e", `MARIADB_USER=${config.user}`);
    env.push("-e", `MARIADB_PASSWORD=${config.password}`);
  }

  const runArgs = [
    "run",
    "-d",
    "--name",
    CONTAINER_NAME,
    "-p",
    `${config.port}:3306`,
    "-v",
    `${VOLUME_NAME}:/var/lib/mysql`,
    ...env,
    IMAGE,
  ];

  const run = execDocker(runArgs);
  if (!run.ok) {
    const stderr = run.stderr.trim();

    if (
      /port is already allocated|Ports are not available|bind.*address already in use/i.test(
        stderr
      )
    ) {
      throw new Error(
        `Le port DB_PORT=${config.port} est indisponible. ` +
          "Action: changez DB_PORT (ex: 3307) ou stoppez le service qui occupe ce port."
      );
    }

    throw new Error(
      "Docker n'a pas pu créer le conteneur MariaDB. " +
        (stderr ? `Détail: ${stderr}` : "") +
        ` Action: consultez la commande: docker ${runArgs.join(" ")}`
    );
  }

  console.log(`OK: conteneur créé et démarré: ${CONTAINER_NAME}`);

  await waitForMariaDb({
    host: "127.0.0.1",
    port: config.port,
    user: config.user,
    password: config.password,
    timeoutMs: 30_000,
  });

  console.log("OK: MariaDB prête");
  console.log("Étape suivante: npm run initdb");
};

try {
  await main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  if (/docker is introuvable|Docker est introuvable/i.test(message)) {
    fail(
      "Docker est introuvable.",
      "Action: installez Docker Desktop (Windows/macOS) et vérifiez que `docker --version` fonctionne."
    );
  } else {
    fail(message);
  }
}
