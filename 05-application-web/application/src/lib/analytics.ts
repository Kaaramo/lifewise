import type { EventView } from "./types.ts";
import { referenceDate } from "./fixtures.ts";
export const timezone = "Africa/Casablanca";
export function localDate(iso: string): string {
  if (!Number.isFinite(Date.parse(iso))) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}
export function filterEvents(
  events: EventView[],
  days: string,
  category = "all",
): EventView[] {
  const end = Date.parse(`${referenceDate}T00:00:00Z`);
  const start =
    days === "all" ? -Infinity : end - (Number(days) - 1) * 86400000;
  return events
    .filter((e) => {
      const day = Date.parse(`${localDate(e.occurredAt)}T00:00:00Z`);
      return (
        Number.isFinite(day) &&
        day >= start &&
        (days === "all" || day <= end) &&
        (category === "all" || e.alert?.category === category)
      );
    })
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
}
export function metrics(events: EventView[]) {
  const unique = [...new Map(events.map((e) => [e.id, e])).values()];
  const alerts = [
    ...new Map(
      unique.filter((e) => e.alert).map((e) => [e.alert!.id, e]),
    ).values(),
  ];
  const useful = alerts.filter((e) => e.usefulness === "useful").length;
  const evaluated = alerts.filter((e) => e.usefulness !== null).length;
  const categories: Record<string, number> = {},
    activity: Record<string, number> = {},
    routines: Record<string, number> = {};
  alerts.forEach((e) => {
    const key = e.alert!.category;
    categories[key] = (categories[key] ?? 0) + 1;
    const day = localDate(e.occurredAt);
    if (day) activity[day] = (activity[day] ?? 0) + 1;
  });
  const departures = unique.filter((e) => e.departureDetected === true);
  departures.forEach((e) => {
    if (!localDate(e.occurredAt)) return;
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        hourCycle: "h23",
      }).format(new Date(e.occurredAt)),
    );
    const key =
      hour < 12
        ? "Matin · 00–12 h"
        : hour < 18
          ? "Après-midi · 12–18 h"
          : "Soir · 18–24 h";
    routines[key] = (routines[key] ?? 0) + 1;
  });
  return {
    alerts: alerts.length,
    departures: departures.length,
    useful,
    evaluated,
    rate: evaluated ? (useful / evaluated) * 100 : null,
    coverage: alerts.length ? (evaluated / alerts.length) * 100 : null,
    categories,
    activity,
    routines,
  };
}
