// Modèle interne de démonstration. Aucun contrat HTTP officiel n'est présumé.
export type ObservationState = "seen" | "not_seen" | "unknown";
export type Observation = {
  object: string;
  state: ObservationState;
  confidence: number | null;
};
export type Correction = {
  object: string;
  state: ObservationState;
  at: string;
};
export type EventView = {
  id: string;
  occurredAt: string;
  source: string;
  departureDetected: boolean | null;
  observations: Observation[];
  context: string;
  decision: string;
  reason: string;
  alert: { id: string; category: string; message: string } | null;
  response: string | null;
  usefulness: "useful" | "not_useful" | null;
  corrections: Correction[];
};
export type Settings = {
  frequency: "normal" | "reduced";
  activeStart: string;
  activeEnd: string;
  timezone: "Africa/Casablanca";
};
export type Snapshot = { version: 1; events: EventView[]; settings: Settings };
export interface LifewiseApi {
  read(): Promise<Snapshot>;
  correctObservation(
    id: string,
    object: string,
    state: ObservationState,
  ): Promise<void>;
  updateSettings(settings: Settings): Promise<void>;
  deleteHistory(): Promise<void>;
  resetDemo(): Promise<void>;
}
