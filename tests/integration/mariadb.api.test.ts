import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import * as mariadb from "mariadb";
import { createApp } from "../../src/app.js";
import { readMariaDbConfig } from "../../src/config/db.js";

const cleanupDb = async () => {
  const config = readMariaDbConfig();
  const conn = await mariadb.createConnection({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
  });

  try {
    // Ordre prudent (sessions dépend des users logiquement, mais pas de FK ici).
    await conn.query("DELETE FROM articles");
    await conn.query("DELETE FROM sessions");
    await conn.query("DELETE FROM users");
  } finally {
    await conn.end();
  }
};

describe("API MariaDB (Supertest)", () => {
  beforeAll(async () => {
    // Ce fichier est destiné à être exécuté via `npm run test:integration:mariadb`.
    process.env.STORAGE_MODE = "MARIADB";
    process.env.NODE_ENV = "test";

    await cleanupDb();
  });

  it("workflow auth + articles", async () => {
    const app = createApp({ enableLogger: false });
    const agent = request.agent(app);

    const health = await agent.get("/api/health");
    expect(health.status).toBe(200);
    expect(health.body.storageMode).toBe("MARIADB");

    const email = `maria.${Date.now()}@example.com`;

    const register = await agent
      .post("/api/auth/register")
      .send({ email, displayName: "Maria", password: "secret" });
    expect(register.status).toBe(201);

    const login = await agent
      .post("/api/auth/login")
      .send({ email, password: "secret" });
    expect(login.status).toBe(200);

    const created = await agent.post("/api/articles").send({
      name: "DBArticle",
      price: 10,
      qty: 1,
    });
    expect(created.status).toBe(201);

    const list = await agent.get("/api/articles");
    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body.length).toBe(1);
  });
});
