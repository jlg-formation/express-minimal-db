import { describe, it, expect } from "vitest";
import { validateNewArticle } from "../../src/validators/validateNewArticle.js";

describe("validateNewArticle", () => {
  it("accepte un payload valide", () => {
    const res = validateNewArticle({ name: "Stylo", price: 1.5, qty: 2 });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value).toEqual({ name: "Stylo", price: 1.5, qty: 2 });
    }
  });

  it("refuse id dans le body", () => {
    const res = validateNewArticle({ id: "x", name: "A", price: 0, qty: 0 });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors).toContain("id is not allowed");
    }
  });

  it("refuse les champs invalides", () => {
    const res = validateNewArticle({ name: " ", price: -1, qty: 1.2 });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors).toContain("name must be a non-empty string");
      expect(res.errors).toContain("price must be a number >= 0");
      expect(res.errors).toContain("qty must be an integer >= 0");
    }
  });
});
