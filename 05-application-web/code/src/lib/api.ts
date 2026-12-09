import type {
  LifewiseApi,
  ObservationState,
  Settings,
  Snapshot,
} from "./types.ts";
import { seed } from "./fixtures.ts";
export const storageKey = "lifewise:demo:v1";
const states = ["seen", "not_seen", "unknown"];
export function validateSettings(s: Settings): void {
  if (
    !["normal", "reduced"].includes(s.frequency) ||
    s.timezone !== "Africa/Casablanca" ||
    ![s.activeStart, s.activeEnd].every((t) =>
      /^([01]\d|2[0-3]):[0-5]\d$/.test(t),
    ) ||
    s.activeStart >= s.activeEnd
  )
    throw new Error(
      "Plage invalide : le début doit précéder la fin. Les plages nocturnes ne sont pas prises en charge.",
    );
}
function parseSnapshot(raw: string): Snapshot {
  const value: unknown = JSON.parse(raw);
  if (
    !value ||
    typeof value !== "object" ||
    !("version" in value) ||
    value.version !== 1 ||
    !("events" in value) ||
    !Array.isArray(value.events) ||
    !("settings" in value)
  )
    throw new Error("format");
  // Validation intégrale via comparaison structurelle avec les types internes.
  for (const e of value.events) {
    if (
      !e ||
      typeof e !== "object" ||
      typeof e.id !== "string" ||
      typeof e.occurredAt !== "string" ||
      !Number.isFinite(Date.parse(e.occurredAt)) ||
      typeof e.source !== "string" ||
      ![true, false, null].includes(e.departureDetected) ||
      !["context", "decision", "reason"].every(
        (k) => typeof e[k] === "string",
      ) ||
      !(e.response === null || typeof e.response === "string") ||
      ![null, "useful", "not_useful"].includes(e.usefulness) ||
      !Array.isArray(e.observations) ||
      !e.observations.every(
        (o: Record<string, unknown>) =>
          o &&
          typeof o.object === "string" &&
          states.includes(String(o.state)) &&
          (o.confidence === null ||
            (typeof o.confidence === "number" &&
              o.confidence >= 0 &&
              o.confidence <= 1)),
      ) ||
      !Array.isArray(e.corrections) ||
      !e.corrections.every(
        (c: Record<string, unknown>) =>
          c &&
          typeof c.object === "string" &&
          states.includes(String(c.state)) &&
          typeof c.at === "string" &&
          Number.isFinite(Date.parse(c.at)),
      ) ||
      !(
        e.alert === null ||
        (typeof e.alert === "object" &&
          ["id", "category", "message"].every(
            (k) => typeof e.alert[k] === "string",
          ))
      )
    )
      throw new Error("format");
  }
  const s = value.settings;
  if (
    !s ||
    typeof s !== "object" ||
    !("frequency" in s) ||
    !("activeStart" in s) ||
    !("activeEnd" in s) ||
    !("timezone" in s) ||
    typeof s.frequency !== "string" ||
    typeof s.activeStart !== "string" ||
    typeof s.activeEnd !== "string" ||
    s.timezone !== "Africa/Casablanca" ||
    !["normal", "reduced"].includes(s.frequency)
  )
    throw new Error("format");
  validateSettings(s as Settings);
  return value as Snapshot;
}
export function createMockApi(
  storage: Pick<Storage, "getItem" | "setItem">,
): LifewiseApi {
  const write = (s: Snapshot) => {
    try {
      storage.setItem(storageKey, JSON.stringify(s));
    } catch {
      throw new Error(
        "Stockage indisponible. Aucune modification enregistrée.",
      );
    }
  };
  const read = async (): Promise<Snapshot> => {
    let raw: string | null;
    try {
      raw = storage.getItem(storageKey);
    } catch {
      throw new Error(
        "Stockage navigateur indisponible. Autorisez le stockage pour utiliser la simulation.",
      );
    }
    if (raw === null) {
      const initial = seed();
      write(initial);
      return initial;
    }
    try {
      return parseSnapshot(raw);
    } catch {
      throw new Error(
        "Données de simulation illisibles. Elles ont été conservées. Utilisez la réinitialisation explicite de la démo.",
      );
    }
  };
  return {
    read,
    async correctObservation(
      id: string,
      object: string,
      state: ObservationState,
    ) {
      if (!states.includes(state))
        throw new Error("État de correction invalide.");
      const s = await read(),
        event = s.events.find((e) => e.id === id);
      if (!event || !event.observations.some((o) => o.object === object))
        throw new Error("Observation introuvable.");
      event.corrections.push({ object, state, at: new Date().toISOString() });
      write(s);
    },
    async updateSettings(settings) {
      validateSettings(settings);
      const s = await read();
      s.settings = settings;
      write(s);
    },
    async deleteHistory() {
      const s = await read();
      s.events = [];
      write(s);
    },
    async resetDemo() {
      write(seed());
    },
  };
}
export function createApi(): LifewiseApi {
  const mode = process.env.NEXT_PUBLIC_LIFEWISE_MODE ?? "mock";
  if (mode !== "mock")
    throw new Error(
      mode === "real"
        ? "API réelle non intégrée : contrat et authentification indisponibles. Aucun passage automatique en simulation."
        : "Mode LIFEWISE invalide. Utilisez mock.",
    );
  return createMockApi(window.localStorage);
}
