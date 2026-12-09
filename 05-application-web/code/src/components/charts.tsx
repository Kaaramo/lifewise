"use client";
import { useId } from "react";
import { metrics } from "../lib/analytics";
import {
  activitySeries,
  countAxis,
  departureHours,
  distribution,
  percent,
} from "../lib/chart-data";
import type { EventView } from "../lib/types";
import { Icon } from "./icon";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name="layers" size={26} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
export function ChartValues({
  rows,
  unit,
}: {
  rows: { label: string; value: number }[];
  unit: string;
}) {
  return (
    <details className="chart-values">
      <summary>Voir les données du graphique</summary>
      <table>
        <caption>Valeurs de la période sélectionnée · {unit}</caption>
        <thead>
          <tr>
            <th scope="col">Repère</th>
            <th scope="col">{unit}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
export function ActivityChart({
  events,
  period,
}: {
  events: EventView[];
  period: string;
}) {
  const id = useId(),
    rows = activitySeries(events, period),
    total = metrics(events).alerts;
  const ticks = countAxis(Math.max(0, ...rows.map((r) => r.value))),
    max = ticks[ticks.length - 1];
  const x = (i: number) =>
    rows.length === 1 ? 320 : 46 + (i / (rows.length - 1)) * 546;
  const y = (v: number) => 196 - (v / max) * 154;
  const path = rows
    .map((r, i) => `${i ? "L" : "M"}${x(i)},${y(r.value)}`)
    .join(" ");
  return (
    <section className="panel activity-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">AU FIL DES JOURS</p>
          <h2>Activité des alertes</h2>
        </div>
        <span className="subtle-badge">{total} alertes</span>
      </div>
      <p className="muted">
        Notifications distinctes par jour · jours sans alerte inclus
      </p>
      {!events.length ? (
        <EmptyState
          title="Aucune activité à afficher"
          description="Les alertes apparaîtront ici lorsque l’historique de la période contiendra des notifications."
        />
      ) : (
        <>
          <svg
            className="time-chart"
            viewBox="0 0 620 242"
            role="img"
            aria-labelledby={id}
          >
            <title id={id}>
              Activité temporelle : {total} alertes sur {rows.length} jours
            </title>
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1="46"
                  y1={y(t)}
                  x2="592"
                  y2={y(t)}
                  className="grid-line"
                />
                <text x="28" y={y(t) + 4} textAnchor="end">
                  {t}
                </text>
              </g>
            ))}
            <text x="46" y="20">
              Alertes / jour
            </text>
            {rows.length > 1 && (
              <path
                d={`${path} L592,196 L46,196 Z`}
                fill="var(--accent)"
                opacity="0.06"
              />
            )}
            <path
              d={path}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
            {rows.map((r, i) => (
              <g key={r.label}>
                <circle
                  cx={x(i)}
                  cy={y(r.value)}
                  r="4"
                  fill="var(--surface)"
                  stroke="var(--accent)"
                  strokeWidth="2"
                >
                  <title>
                    {r.label} : {r.value} alerte(s)
                  </title>
                </circle>
                {(rows.length <= 7 ||
                  i === 0 ||
                  i === rows.length - 1 ||
                  i % Math.ceil(rows.length / 6) === 0) && (
                  <text x={x(i)} y="226" textAnchor="middle">
                    {r.label.slice(8)}/{r.label.slice(5, 7)}
                  </text>
                )}
              </g>
            ))}
          </svg>
          <ChartValues rows={rows} unit="Alertes" />
        </>
      )}
    </section>
  );
}
const colors = ["#ff7a1a", "#b8bbc4", "#626771"];
export function CategoryChart({ events }: { events: EventView[] }) {
  const id = useId(),
    m = metrics(events),
    segments = distribution(m.categories);
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">RÉPARTITION</p>
          <h2>Types d’alertes</h2>
        </div>
        <Icon name="bell" />
      </div>
      <p className="muted">
        Part de chaque catégorie dans les {m.alerts} alertes émises.
      </p>
      {!m.alerts ? (
        <EmptyState
          title="Aucune alerte sur cette période"
          description="La répartition sera calculée à partir des notifications disponibles."
        />
      ) : (
        <div className="donut-layout">
          <svg
            viewBox="0 0 180 180"
            className="donut"
            role="img"
            aria-labelledby={id}
          >
            <title id={id}>
              Répartition des {m.alerts} alertes par catégorie
            </title>
            <circle
              cx="90"
              cy="90"
              r="65"
              fill="none"
              stroke="var(--border)"
              strokeWidth="17"
            />
            {segments.map((s, i) => (
              <circle
                key={s.label}
                cx="90"
                cy="90"
                r="65"
                fill="none"
                stroke={colors[i % colors.length]}
                strokeWidth="17"
                pathLength="100"
                strokeDasharray={`${s.share} ${100 - s.share}`}
                strokeDashoffset={-s.offset}
                transform="rotate(-90 90 90)"
              >
                <title>
                  {s.label} : {s.value}, {percent(s.share)}
                </title>
              </circle>
            ))}
            <text x="90" y="90" textAnchor="middle" className="donut-total">
              {m.alerts}
            </text>
            <text x="90" y="112" textAnchor="middle" className="donut-caption">
              alertes
            </text>
          </svg>
          <ul className="chart-legend">
            {segments.map((s, i) => (
              <li key={s.label}>
                <span className="legend-label">
                  <i style={{ background: colors[i % colors.length] }} />
                  {s.label}
                </span>
                <strong>
                  {s.value}
                  <small>{percent(s.share)}</small>
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
export function DepartureChart({ events }: { events: EventView[] }) {
  const id = useId(),
    { bins, unknownDates } = departureHours(events),
    total = bins.reduce((sum, r) => sum + r.value, 0);
  const ticks = countAxis(Math.max(0, ...bins.map((r) => r.value))),
    max = ticks[ticks.length - 1];
  const y = (v: number) => 180 - (v / max) * 142;
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">DISTRIBUTION HORAIRE</p>
          <h2>Routines de départ</h2>
        </div>
        <span className="subtle-badge">{total} départs datés</span>
      </div>
      <p className="muted">
        Heures locales · Africa/Casablanca · un indice ne confirme pas un
        départ.
      </p>
      {!total ? (
        <EmptyState
          title="Aucun départ daté"
          description="Les heures inconnues sont exclues de cet histogramme."
        />
      ) : (
        <>
          <svg
            viewBox="0 0 620 224"
            className="time-chart histogram"
            role="img"
            aria-labelledby={id}
          >
            <title id={id}>
              Histogramme horaire : {total} départs détectés, de 00 à 24 heures
            </title>
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1="38"
                  y1={y(t)}
                  x2="602"
                  y2={y(t)}
                  className="grid-line"
                />
                <text x="26" y={y(t) + 4} textAnchor="end">
                  {t}
                </text>
              </g>
            ))}
            {bins.map((r, i) => (
              <g key={r.label}>
                <rect
                  x={42 + i * 23.2}
                  y={y(r.value)}
                  width="14"
                  height={180 - y(r.value)}
                  rx="3"
                  fill="var(--accent)"
                >
                  <title>
                    {r.label} : {r.value} départ(s)
                  </title>
                </rect>
                {i % 4 === 0 && (
                  <text x={49 + i * 23.2} y="207" textAnchor="middle">
                    {r.label}
                  </text>
                )}
              </g>
            ))}
            <text x="602" y="207" textAnchor="end">
              24 h
            </text>
          </svg>
          <ChartValues rows={bins} unit="Départs" />
        </>
      )}
      <p className="chart-footnote">
        {unknownDates ? `${unknownDates} date(s) inconnue(s) exclue(s). ` : ""}
        Échantillon de simulation ; aucune habitude déduite.
      </p>
    </section>
  );
}
export function EvaluationChart({ events }: { events: EventView[] }) {
  const m = metrics(events);
  return (
    <section className="panel evaluation-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">RETOURS EXPLICITES</p>
          <h2>Utilité et couverture</h2>
        </div>
        <Icon name="message" />
      </div>
      <div className="evaluation-grid">
        {[
          {
            label: "Utilité des alertes",
            value: m.rate,
            detail: `${m.useful} utile(s) / ${m.evaluated} évaluée(s)`,
          },
          {
            label: "Couverture des évaluations",
            value: m.coverage,
            detail: `${m.evaluated} évaluée(s) / ${m.alerts} émise(s)`,
          },
        ].map((item) => (
          <div className="evaluation-item" key={item.label}>
            <div className="section-heading">
              <h3>{item.label}</h3>
              <strong>
                {item.value === null ? "Non évalué" : percent(item.value)}
              </strong>
            </div>
            <div
              className="meter"
              role={item.value === null ? "img" : "meter"}
              aria-label={
                item.value === null
                  ? `${item.label} : non applicable, aucune donnée`
                  : item.label
              }
              aria-valuemin={item.value === null ? undefined : 0}
              aria-valuemax={item.value === null ? undefined : 100}
              aria-valuenow={item.value ?? undefined}
              aria-valuetext={
                item.value === null ? undefined : percent(item.value)
              }
            >
              <span style={{ width: `${item.value ?? 0}%` }} />
            </div>
            <p>{item.detail}</p>
          </div>
        ))}
      </div>
      <p className="chart-footnote">
        Échelle fixe de 0 à 100 %. « Ignorer » et « Rappeler » ne sont pas des
        évaluations. Aucun retour n’est déduit.
      </p>
    </section>
  );
}
