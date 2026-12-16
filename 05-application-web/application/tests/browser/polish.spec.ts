import { test, expect } from "@playwright/test";

test("quatre écrans responsive, graphiques filtrés et retour liste mobile", async ({
  page,
}, testInfo) => {
  const noOverflow = async () =>
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  await page.goto("/");
  await expect(
    page.getByRole("img", {
      name: /Activité temporelle : 8 alertes sur 6 jours/,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "LIFEWISE", exact: true }),
  ).toBeVisible();
  await noOverflow();
  await page
    .getByRole("combobox", { name: "Période", exact: true })
    .selectOption("1");
  await expect(
    page.getByRole("img", {
      name: /Activité temporelle : 2 alertes sur 1 jours/,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Indicateurs", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Types d’alertes" }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Période", exact: true })
    .selectOption("1");
  await expect(
    page.getByRole("img", { name: "Répartition des 2 alertes par catégorie" }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: /Histogramme horaire : 2 départs détectés/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("meter", { name: "Utilité des alertes", exact: true }),
  ).toHaveAttribute("aria-valuenow", "100");
  await expect(
    page.getByRole("meter", { name: "Couverture des évaluations" }),
  ).toHaveAttribute("aria-valuenow", "100");
  await page
    .getByText("Voir les données du graphique", { exact: true })
    .first()
    .click();
  await expect(page.getByRole("table").first()).toBeVisible();
  await noOverflow();
  await page.getByRole("link", { name: "Historique", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Journal des événements" }),
  ).toBeVisible();
  await noOverflow();
  await page.screenshot({
    path: `../documents/captures/06-historique-liste-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("combobox", { name: "Type d’alerte", exact: true })
    .selectOption("Portefeuille");
  await expect(
    page.getByText("3 événement(s)", { exact: false }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Pensez à vérifier votre portefeuille/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Corrections utilisateur" }),
  ).toBeVisible();
  await expect(page.getByText("Confiance 91 %", { exact: true })).toHaveCount(
    3,
  );
  await noOverflow();
  if (testInfo.project.name === "mobile") {
    await expect(
      page.getByRole("button", { name: "Retour à la liste" }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Événements", exact: true }),
    ).toBeHidden();
    await page.getByRole("button", { name: "Retour à la liste" }).click();
    await expect(
      page.getByRole("region", { name: "Événements", exact: true }),
    ).toBeVisible();
  }
  await page.getByRole("link", { name: "Réglages", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Fonctionnement simulé" }),
  ).toBeVisible();
  await noOverflow();
  await page.getByLabel("Début", { exact: true }).fill("23:00");
  await page.getByLabel("Fin", { exact: true }).fill("06:00");
  await page.getByRole("button", { name: "Enregistrer les réglages" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Plage invalide" }),
  ).toBeVisible();
  await expect(page.getByLabel("Début", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await page.reload();
  await expect(page.getByLabel("Début", { exact: true })).toHaveValue("07:00");
  await page
    .getByRole("button", {
      name: "Supprimer l’historique de simulation",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Supprimer les événements fictifs ?" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(
    page.getByRole("button", {
      name: "Supprimer l’historique de simulation",
      exact: true,
    }),
  ).toBeFocused();
});
