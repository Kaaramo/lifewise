import type { EventView, Snapshot } from "./types.ts";
export const referenceDate = "2026-12-08";
export function seed(): Snapshot {
  const events: EventView[] = Array.from({ length: 12 }, (_, i) => {
    const category = ["Portefeuille", "Clés", "Téléphone"][i % 3];
    return {
      id: `demo-${i + 1}`,
      occurredAt: `2026-12-${String(8 - Math.floor(i / 2)).padStart(2, "0")}T${i % 2 ? "17:30" : "07:45"}:00Z`,
      source: "Banc synthétique",
      departureDetected: i < 10,
      observations: ["Téléphone", "Clés", "Portefeuille"].map((object) => ({
        object,
        state:
          i === 9
            ? "unknown"
            : object === category && i < 8
              ? "not_seen"
              : "seen",
        confidence: i === 9 ? null : 0.91,
      })),
      context:
        "Scénario fictif de sortie du domicile. Rendez-vous simulé à 10 h.",
      decision: i < 8 ? "Proposer une vérification" : "Aucune notification",
      reason:
        i < 8
          ? `${category} : observation hors champ et indice de départ détecté. Cela ne prouve pas un oubli.`
          : i < 10
            ? "Observations complètes ou incertaines ; aucune alerte émise dans ce scénario."
            : "Aucun départ détecté.",
      alert:
        i < 8
          ? {
              id: `alert-${i}`,
              category,
              message: `Pensez à vérifier ${category === "Clés" ? "vos clés" : `votre ${category.toLowerCase()}`}.`,
            }
          : null,
      response:
        i >= 8
          ? null
          : i % 3 === 0
            ? "Rappeler dans 5 min"
            : i % 3 === 1
              ? "Ignorer"
              : null,
      usefulness: i < 3 ? "useful" : i === 3 ? "not_useful" : null,
      corrections: [],
    };
  });
  return {
    version: 1,
    events,
    settings: {
      frequency: "normal",
      activeStart: "07:00",
      activeEnd: "22:00",
      timezone: "Africa/Casablanca",
    },
  };
}
