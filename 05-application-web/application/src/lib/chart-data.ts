import { localDate, metrics, timezone } from "./analytics.ts";
import { referenceDate } from "./fixtures.ts";
import type { EventView } from "./types.ts";

export function percent(value: number | null): string {
  return value === null
    ? "Non évalué"
    : `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(value)} %`;
}
export function formatEventDate(iso: string, timeOnly = false): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: timezone,
    ...(timeOnly
      ? { timeStyle: "short" }
      : { dateStyle: "medium", timeStyle: "short" }),
  }).format(new Date(iso));
}
// Les jours sans notification restent à zéro, sans interpolation de données.
export function activitySeries(events: EventView[], period: string) {
  const dated = events
    .map((e) => localDate(e.occurredAt))
    .filter(Boolean)
    .sort();
  if (!dated.length) return [];
  const start =
    period === "all"
      ? Date.parse(`${dated[0]}T00:00:00Z`)
      : Date.parse(`${referenceDate}T00:00:00Z`) -
        (Number(period) - 1) * 86400000;
  const end = Date.parse(
    `${period === "all" ? dated[dated.length - 1] : referenceDate}T00:00:00Z`,
  );
  const activity = metrics(events).activity;
  const days = Math.floor((end - start) / 86400000) + 1;
  if (!Number.isFinite(days) || days <= 0 || days > 3660) return [];
  return Array.from({ length: days }, (_, i) => {
    const day = new Date(start + i * 86400000).toISOString().slice(0, 10);
    return { label: day, value: activity[day] ?? 0 };
  });
}
export function departureHours(events: EventView[]) {
  const bins = Array.from({ length: 24 }, (_, hour) => ({
    label: `${String(hour).padStart(2, "0")} h`,
    value: 0,
  }));
  let unknownDates = 0;
  const departures = [
    ...new Map(
      events.filter((e) => e.departureDetected === true).map((e) => [e.id, e]),
    ).values(),
  ];
  departures.forEach((e) => {
    if (!localDate(e.occurredAt)) {
      unknownDates++;
      return;
    }
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        hourCycle: "h23",
      }).format(new Date(e.occurredAt)),
    );
    bins[hour].value++;
  });
  return { bins, unknownDates };
}
export function distribution(values: Record<string, number>) {
  const total = Object.values(values).reduce((sum, count) => sum + count, 0);
  let offset = 0;
  return Object.entries(values)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, value]) => {
      const share = total ? (value / total) * 100 : 0;
      const item = { label, value, share, offset };
      offset += share;
      return item;
    });
}
export function countAxis(max: number): number[] {
  const step = Math.max(1, Math.ceil(max / 4));
  return Array.from(
    { length: Math.max(1, Math.ceil(max / step)) + 1 },
    (_, i) => i * step,
  );
}
