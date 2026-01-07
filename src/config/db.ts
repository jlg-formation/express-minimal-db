import * as mariadb from "mariadb";

export type MariaDbConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

const DEFAULT_DB_HOST = "localhost";
const DEFAULT_DB_PORT = 3306;
const DEFAULT_DB_USER = "root";
const DEFAULT_DB_PASSWORD = "changeme";
const DEFAULT_DB_NAME = "express_minimal_db";

export const readMariaDbConfig = (): MariaDbConfig => {
  const host = (process.env.DB_HOST ?? DEFAULT_DB_HOST).trim();

  const rawPort = (process.env.DB_PORT ?? String(DEFAULT_DB_PORT)).trim();
  const port = Number.parseInt(rawPort, 10);
  if (!Number.isFinite(port) || port <= 0) {
    throw new Error(`Invalid DB_PORT: ${rawPort}`);
  }

  const user = (process.env.DB_USER ?? DEFAULT_DB_USER).trim();
  const password = (process.env.DB_PASSWORD ?? DEFAULT_DB_PASSWORD).trim();
  const database = (process.env.DB_NAME ?? DEFAULT_DB_NAME).trim();

  return { host, port, user, password, database };
};

type MariaDbPool = ReturnType<typeof mariadb.createPool>;

let pool: MariaDbPool | null = null;

export const getMariaDbPool = (): MariaDbPool => {
  if (pool) return pool;

  const config = readMariaDbConfig();
  pool = mariadb.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    connectionLimit: 5,
  });

  return pool;
};
