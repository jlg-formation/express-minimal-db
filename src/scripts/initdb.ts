import * as mariadb from "mariadb";
import { loadEnv } from "../config/env.js";
import { getMariaDbPool, readMariaDbConfig } from "../config/db.js";

const isSafeDbIdentifier = (value: string): boolean => {
  return /^[A-Za-z0-9_]+$/.test(value);
};

const main = async () => {
  loadEnv();

  const config = readMariaDbConfig();

  if (!isSafeDbIdentifier(config.database)) {
    throw new Error(
      `DB_NAME contient des caractères non supportés: ${config.database}. ` +
        "Utiliser uniquement lettres, chiffres et underscore."
    );
  }

  console.log(
    `Init MariaDB: host=${config.host} port=${config.port} user=${config.user} db=${config.database}`
  );

  // 1) Crée la base si nécessaire.
  const adminConn = await mariadb.createConnection({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
  });

  try {
    await adminConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
  } finally {
    await adminConn.end();
  }

  // 2) Crée les tables dans la base.
  const pool = getMariaDbPool();

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        displayName VARCHAR(255) NOT NULL,
        passwordSalt VARCHAR(255) NOT NULL,
        passwordHash VARCHAR(255) NOT NULL,
        createdAt BIGINT NOT NULL,
        UNIQUE KEY uq_users_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        sessionId VARCHAR(36) PRIMARY KEY,
        userId VARCHAR(36) NOT NULL,
        expiresAt BIGINT NULL,
        KEY idx_sessions_userId (userId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price DOUBLE NOT NULL,
        qty INT NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log("OK: users, sessions, articles");
    console.log("Étape suivante: npm run dev");
  } finally {
    await pool.end();
  }
};

try {
  await main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`initdb: échec: ${message}`);
  process.exitCode = 1;
}
