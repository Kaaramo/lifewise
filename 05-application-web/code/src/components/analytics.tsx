"use client";
import { metrics } from "../lib/analytics";
import { percent } from "../lib/chart-data";
import type { EventView } from "../lib/types";
import { Icon, type IconName } from "./icon";
export function Period({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="period">
      <Icon name="clock" size={16} />
      <span>Période</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">Toute la démo</option>
        <option value="7">7 jours</option>
        <option value="1">8 décembre</option>
      </select>
    </label>
  );
}
export function Kpis({ events }: { events: EventView[] }) {
  const m = metrics(events);
  const cards: {
    title: string;
    value: string | number;
    icon: IconName;
    detail: string;
  }[] = [
    {
      title: "Alertes émises",
      value: m.alerts,
      icon: "bell",
      detail: "Notifications distinctes de la période",
    },
    {
      title: "Départs détectés",
      value: m.departures,
      icon: "departure",
      detail: "Indices simulés · départs non confirmés",
    },
    {
      title: "Alertes jugées utiles",
      value: m.rate === null ? "Non évalué" : percent(m.rate),
      icon: "check",
      detail: `${m.useful} utile(s) / ${m.evaluated} évaluée(s) · Couverture ${m.coverage === null ? "non applicable" : percent(m.coverage)}`,
    },
  ];
  return (
    <div className="kpis">
      {cards.map((c) => (
        <article key={c.title}>
          <div className="kpi-top">
            <p>{c.title}</p>
            <span className="icon-tile">
              <Icon name={c.icon} />
            </span>
          </div>
          <strong>{c.value}</strong>
          <small>{c.detail}</small>
        </article>
      ))}
    </div>
  );
}
