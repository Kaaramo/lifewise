"use client";
import { metrics } from "../lib/analytics";
import type { EventView } from "../lib/types";
export function Period({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="period">
      Période{" "}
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
  return (
    <div className="kpis">
      <article>
        <p>Alertes émises</p>
        <strong>{m.alerts}</strong>
        <small>Notifications distinctes de la période</small>
      </article>
      <article>
        <p>Départs détectés</p>
        <strong>{m.departures}</strong>
        <small>Indices simulés, pas de départs confirmés</small>
      </article>
      <article>
        <p>Alertes jugées utiles</p>
        <strong>
          {m.rate === null ? "Non évalué" : `${Math.round(m.rate)} %`}
        </strong>
        <small>
          {m.useful} utile(s) / {m.evaluated} évaluée(s) · Couverture{" "}
          {m.coverage === null
            ? "non applicable"
            : `${Math.round(m.coverage)} %`}
        </small>
      </article>
    </div>
  );
}
export function Bars({
  title,
  values,
  unit,
  description,
}: {
  title: string;
  values: Record<string, number>;
  unit: string;
  description: string;
}) {
  const total = Object.values(values).reduce((a, b) => a + b, 0),
    max = Math.max(1, ...Object.values(values));
  return (
    <section className="panel">
      <div className="section-heading">
        <h2>{title}</h2>
        <small>
          {total} {unit}
        </small>
      </div>
      <p className="muted">{description}</p>
      {!total ? (
        <p className="empty">Aucune donnée sur cette période.</p>
      ) : (
        <ul className="bars">
          {Object.entries(values)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([label, count]) => (
              <li key={label}>
                <div>
                  <span>{label}</span>
                  <b>
                    {count}{" "}
                    <small>({Math.round((count / total) * 100)} %)</small>
                  </b>
                </div>
                <div className="track" aria-hidden="true">
                  <div style={{ width: `${(count / max) * 100}%` }} />
                </div>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}
