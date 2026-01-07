import { describe, it, expect } from "vitest";
import type { Server } from "node:http";
import { createApp } from "../../src/app.js";

const startEphemeralServer = async (): Promise<{
  baseUrl: string;
  close: () => Promise<void>;
}> => {
  const app = createApp({ enableLogger: false });

  const server: Server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });

  const addr = server.address();
  if (!addr || typeof addr === "string") {
    throw new Error("Impossible de récupérer le port du serveur");
  }

  const baseUrl = `http://127.0.0.1:${addr.port}`;

  return {
    baseUrl,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
};

const extractCookie = (setCookie: string | null): string | null => {
  if (!setCookie) return null;
  // Exemple: sid=...; Path=/; HttpOnly; SameSite=Lax
  const first = setCookie.split(";")[0];
  return first.includes("=") ? first : null;
};

describe("API RAM (fetch: équivalent curl TS)", () => {
  it("auth + articles via HTTP réel", async () => {
    process.env.STORAGE_MODE = "RAM";
    process.env.NODE_ENV = "test";

    const { baseUrl, close } = await startEphemeralServer();

    try {
      const email = `bob.${Date.now()}@example.com`;

      const reg = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          displayName: "Bob",
          password: "secret",
        }),
      });
      expect(reg.status).toBe(201);

      const login = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "secret" }),
      });
      expect(login.status).toBe(200);

      const sid = extractCookie(login.headers.get("set-cookie"));
      expect(sid).toMatch(/^sid=/);

      const list = await fetch(`${baseUrl}/api/articles`, {
        headers: { cookie: sid ?? "" },
      });
      expect(list.status).toBe(200);

      const created = await fetch(`${baseUrl}/api/articles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: sid ?? "",
        },
        body: JSON.stringify({ name: "Cahier", price: 2.0, qty: 1 }),
      });
      expect(created.status).toBe(201);
      const createdBody = await created.json();
      expect(createdBody.name).toBe("Cahier");

      const logout = await fetch(`${baseUrl}/api/auth/logout`, {
        method: "POST",
        headers: { cookie: sid ?? "" },
      });
      expect(logout.status).toBe(204);

      const after = await fetch(`${baseUrl}/api/articles`, {
        headers: { cookie: sid ?? "" },
      });
      expect(after.status).toBe(401);
    } finally {
      await close();
    }
  });
});
