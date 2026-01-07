import { test, expect } from "@playwright/test";

test("workflow minimal: register → login → CRUD articles → logout", async ({
  page,
}) => {
  await page.goto("/");

  // Register
  await page.getByRole("tab", { name: "Inscription" }).click();
  const email = `e2e.${Date.now()}@example.com`;
  await page.locator("#registerEmail").fill(email);
  await page.locator("#registerDisplayName").fill("E2E User");
  await page.locator("#registerPassword").fill("secret");
  await page
    .locator("#registerForm")
    .getByRole("button", { name: "Créer le compte" })
    .click();
  await expect(page.locator("#status")).toContainText("Compte créé");

  // Login
  await page.getByRole("tab", { name: "Connexion" }).click();
  await page.locator("#loginEmail").fill(email);
  await page.locator("#loginPassword").fill("secret");
  await page
    .locator("#loginForm")
    .getByRole("button", { name: "Se connecter" })
    .click();
  await expect(page.locator("#status")).toContainText("Connecté");

  // Create an article
  await expect(page.locator("#createArticleForm")).toBeVisible();
  await page.locator("#articleName").fill("Article E2E");
  await page.locator("#articlePrice").fill("3.5");
  await page.locator("#articleQty").fill("2");
  await page
    .locator("#createArticleForm")
    .getByRole("button", { name: "Créer l'article" })
    .click();
  await expect(page.locator("#status")).toContainText("Article créé");

  // Ensure it appears in list
  await expect(page.locator("#articlesList")).toContainText("Article E2E");

  // Select and delete
  const firstCheckbox = page
    .locator('#articlesList input[type="checkbox"]')
    .first();
  await firstCheckbox.check();
  await page.locator("#deleteSelectedArticlesButton").click();
  await expect(page.locator("#status")).toContainText("Articles supprimés");
  await expect(page.locator("#articlesList")).toContainText("Aucun article");

  // Logout
  await page.locator("#logoutButton").click();
  await expect(page.locator("#status")).toContainText("Déconnecté");

  // Back to unauthenticated state
  await expect(page.locator("#articlesMessage")).toBeVisible();
  await expect(page.locator("#articlesMessage")).toContainText(
    "Connectez-vous pour voir la liste des articles"
  );
});
