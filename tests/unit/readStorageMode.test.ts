import { describe, it, expect } from "vitest";
import { readStorageMode } from "../../src/config/storageMode.js";

describe("readStorageMode", () => {
  it("retourne RAM par défaut", () => {
    const prev = process.env.STORAGE_MODE;
    delete process.env.STORAGE_MODE;

    expect(readStorageMode()).toBe("RAM");

    if (prev === undefined) delete process.env.STORAGE_MODE;
    else process.env.STORAGE_MODE = prev;
  });

  it("accepte MARIADB (case-insensitive)", () => {
    const prev = process.env.STORAGE_MODE;
    process.env.STORAGE_MODE = "mariadb";

    expect(readStorageMode()).toBe("MARIADB");

    if (prev === undefined) delete process.env.STORAGE_MODE;
    else process.env.STORAGE_MODE = prev;
  });

  it("rejette une valeur inconnue", () => {
    const prev = process.env.STORAGE_MODE;
    process.env.STORAGE_MODE = "nope";

    expect(() => readStorageMode()).toThrow(/Invalid STORAGE_MODE/);

    if (prev === undefined) delete process.env.STORAGE_MODE;
    else process.env.STORAGE_MODE = prev;
  });
});
