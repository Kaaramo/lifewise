import { test, expect } from "@playwright/test";
test("parcours complet : correction, réglages, annulation, suppression et reload", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByText("Simulation — données fictives")).toBeVisible();
  await expect(page.getByText("75 %", { exact: true })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Aller au contenu" }),
  ).toBeFocused();
  await page
    .getByRole("heading", { name: "Vue d’ensemble", exact: true })
    .click();
  await page.screenshot({
    path: `../documents/captures/01-dashboard-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("link", { name: "Comprendre cet événement" }).click();
  await page.getByRole("button", { name: "Corriger une observation" }).click();
  await page
    .getByRole("combobox", { name: "Objet", exact: true })
    .selectOption("Portefeuille");
  await page.getByLabel("État corrigé").selectOption("seen");
  await page.getByRole("button", { name: "Enregistrer la correction" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Correction enregistrée",
  );
  await page.reload();
  await expect(
    page.getByText("Portefeuille : Repéré", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText("Non repéré dans le champ", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `../documents/captures/02-correction-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("link", { name: "Indicateurs", exact: false }).click();
  await expect(
    page.getByRole("heading", { name: "Types d’alertes" }),
  ).toBeVisible();
  await page.screenshot({
    path: `../documents/captures/03-indicateurs-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("link", { name: "Réglages", exact: false }).click();
  await page.getByLabel("Fréquence des alertes").selectOption("reduced");
  await page.getByLabel("Début", { exact: true }).fill("08:00");
  await page.getByRole("button", { name: "Enregistrer les réglages" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Réglages de simulation enregistrés",
  );
  await page.reload();
  await expect(page.getByLabel("Fréquence des alertes")).toHaveValue("reduced");
  await expect(page.getByLabel("Début", { exact: true })).toHaveValue("08:00");
  await page.screenshot({
    path: `../documents/captures/04-reglages-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("button", {
      name: "Supprimer l’historique de simulation",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", { name: "Annuler", exact: true }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Annuler", exact: true }).click();
  await page.getByRole("link", { name: "Historique", exact: false }).click();
  await expect(
    page.getByText("12 événement(s)", { exact: false }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Réglages", exact: false }).click();
  await page
    .getByRole("button", {
      name: "Supprimer l’historique de simulation",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Confirmer", exact: true }).click();
  await expect(page.getByRole("status")).toContainText(
    "Historique de simulation supprimé",
  );
  await page.getByRole("link", { name: "Historique", exact: false }).click();
  await expect(page).toHaveURL(/\/historique$/);
  await page.reload();
  await expect(
    page.getByText("Aucun événement sur cette période."),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Vue d’ensemble", exact: false })
    .click();
  await expect(page.getByText("Non évalué", { exact: true })).toBeVisible();
  await page.screenshot({
    path: `../documents/captures/05-vide-${testInfo.project.name}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
test("erreur de stockage visible sans remplacement silencieux", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("lifewise:demo:v1", "{broken"),
  );
  await page.goto("/");
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Données de simulation illisibles" }),
  ).toContainText("Données de simulation illisibles");
  expect(
    await page.evaluate(() => localStorage.getItem("lifewise:demo:v1")),
  ).toBe("{broken");
});
