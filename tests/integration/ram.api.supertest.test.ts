import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app.js";

describe("API RAM (Supertest)", () => {
  it("workflow auth + articles + logout", async () => {
    process.env.STORAGE_MODE = "RAM";
    process.env.NODE_ENV = "test";

    const app = createApp({ enableLogger: false });
    const agent = request.agent(app);

    const health = await agent.get("/api/health");
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ status: "ok", storageMode: "RAM" });

    const email = `alice.${Date.now()}@example.com`;

    const register = await agent
      .post("/api/auth/register")
      .send({ email, displayName: "Alice", password: "secret" });
    expect(register.status).toBe(201);
    expect(register.body.email).toBe(email);

    const login = await agent
      .post("/api/auth/login")
      .send({ email, password: "secret" });
    expect(login.status).toBe(200);
    expect(login.headers["set-cookie"]?.join("\n") ?? "").toContain("sid=");

    const listEmpty = await agent.get("/api/articles");
    expect(listEmpty.status).toBe(200);
    expect(Array.isArray(listEmpty.body)).toBe(true);

    const created = await agent.post("/api/articles").send({
      name: "Stylo",
      price: 1.5,
      qty: 2,
    });
    expect(created.status).toBe(201);
    expect(created.body.name).toBe("Stylo");
    expect(typeof created.body.id).toBe("string");

    const list = await agent.get("/api/articles");
    expect(list.status).toBe(200);
    expect(list.body.length).toBe(1);

    const del = await agent.delete(`/api/articles/${created.body.id}`);
    expect(del.status).toBe(204);

    const logout = await agent.post("/api/auth/logout");
    expect(logout.status).toBe(204);

    const after = await agent.get("/api/articles");
    expect(after.status).toBe(401);
    expect(after.body).toEqual({ error: "UNAUTHENTICATED" });
  });
});
