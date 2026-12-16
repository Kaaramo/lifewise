"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "./provider";
import { filterEvents, timezone } from "../lib/analytics";
import { formatEventDate, percent } from "../lib/chart-data";
import { Period } from "./analytics";
import { Icon, objectIcon, type IconName } from "./icon";
import { EmptyState } from "./charts";
import type { EventView, ObservationState } from "../lib/types";
const labels: Record<ObservationState, string> = {
  seen: "Repéré",
  not_seen: "Non repéré dans le champ",
  unknown: "Inconnu",
};
export function History() {
  const { data, error } = useStore(),
    [period, setPeriod] = useState("all"),
    [category, setCategory] = useState("all");
  const params = useSearchParams(),
    activeId = params.get("event"),
    router = useRouter();
  const events = filterEvents(data?.events ?? [], period, category),
    event = events.find((e) => e.id === activeId);
  const listRef = useRef<HTMLElement>(null),
    lastSelected = useRef<string | null>(null);
  useEffect(() => {
    if (!activeId && lastSelected.current) {
      listRef.current?.focus();
      lastSelected.current = null;
    }
  }, [activeId]);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">OBSERVER · COMPRENDRE · CORRIGER</p>
          <h1>
            Historique
            <span className="title-dot" />
          </h1>
          <p>
            Chaque événement a une histoire. Retrouvez les observations et leurs
            raisons.
          </p>
        </div>
        <Period value={period} onChange={setPeriod} />
      </div>
      <div className="filters">
        <label>
          <Icon name="layers" size={16} />
          <span>Type d’alerte</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">Tous les événements</option>
            {["Portefeuille", "Clés", "Téléphone"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <span>
          {events.length} événement(s) · {timezone} · Données fictives
        </span>
      </div>
      {!data ? (
        <div className="panel loading-state">
          <Icon name="history" />
          <p>{error ? "Historique indisponible." : "Chargement…"}</p>
        </div>
      ) : (
        <div className={`history-grid ${event ? "has-detail" : ""}`}>
          <section
            ref={listRef}
            tabIndex={-1}
            className="panel event-list"
            aria-label="Événements"
          >
            <div className="list-heading">
              <h2>Journal des événements</h2>
              <span>{events.length}</span>
            </div>
            {!events.length && (
              <EmptyState
                title="Aucun événement sur cette période."
                description="Modifiez les filtres ou rejouez la simulation depuis les réglages."
              />
            )}
            {events.map((e) => (
              <button
                key={e.id}
                className={`event-card ${activeId === e.id ? "selected" : ""}`}
                onClick={() => {
                  lastSelected.current = e.id;
                  router.replace(
                    `/historique?event=${encodeURIComponent(e.id)}`,
                    { scroll: false },
                  );
                }}
                aria-pressed={activeId === e.id}
              >
                <span className="event-card-top">
                  <span className="icon-tile">
                    <Icon name={objectIcon(e.alert?.category)} size={19} />
                  </span>
                  <time dateTime={e.occurredAt}>
                    {formatEventDate(e.occurredAt)}
                  </time>
                  <Icon name="arrow" size={16} />
                </span>
                <b>{e.alert?.message ?? "Observation sans alerte"}</b>
                <span className="event-card-bottom">
                  <span className={`status-pill ${e.alert ? "attention" : ""}`}>
                    {e.alert ? "Vérification proposée" : "Sans notification"}
                  </span>
                  <small>
                    {e.corrections.length
                      ? `${e.corrections.length} correction(s) utilisateur`
                      : (e.response ?? "Réponse non renseignée")}
                  </small>
                </span>
              </button>
            ))}
          </section>
          {event ? (
            <Detail
              key={event.id}
              event={event}
              back={() => router.replace("/historique", { scroll: false })}
            />
          ) : (
            <section className="panel detail-placeholder">
              <EmptyState
                title="Un événement, toutes ses étapes"
                description="Sélectionnez un événement pour lire son contexte, les observations, la décision et les éventuelles corrections."
              />
              <ol className="preview-steps">
                {[
                  "Contexte",
                  "Observation",
                  "Décision",
                  "Notification",
                  "Réponse",
                  "Correction",
                ].map((s, i) => (
                  <li key={s}>
                    <span>{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
    </>
  );
}
function Step({
  number,
  icon,
  title,
  children,
}: {
  number: string;
  icon: IconName;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="timeline-step">
      <span className="step-icon">
        <Icon name={icon} size={17} />
      </span>
      <div className="step-content">
        <h3>
          <span>{number}</span>
          {title}
        </h3>
        {children}
      </div>
    </section>
  );
}
function Detail({ event, back }: { event: EventView; back: () => void }) {
  const { busy, mutate } = useStore(),
    [editing, setEditing] = useState(false),
    [object, setObject] = useState(event.observations[0]?.object ?? ""),
    [state, setState] = useState<ObservationState>("seen");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (window.matchMedia("(max-width: 900px)").matches) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    }
  }, [event.id]);
  return (
    <section className="panel detail">
      <button type="button" className="secondary mobile-back" onClick={back}>
        <Icon name="back" size={17} />
        Retour à la liste
      </button>
      <div className="detail-heading">
        <span className="icon-tile accent">
          <Icon name={objectIcon(event.alert?.category)} size={25} />
        </span>
        <div>
          <p className="eyebrow">DÉTAIL · {event.id}</p>
          <h2 tabIndex={-1} ref={heading}>
            {event.alert?.category ?? "Observation"}
          </h2>
        </div>
        <span className="subtle-badge">Simulation</span>
      </div>
      <p className="detail-date">
        <Icon name="clock" size={14} />
        {formatEventDate(event.occurredAt)} · {event.source}
      </p>
      <div className="timeline">
        <Step number="01" icon="layers" title="Contexte">
          <p>{event.context}</p>
          <span className="status-pill">
            Départ détecté :{" "}
            {event.departureDetected === null
              ? "inconnu"
              : event.departureDetected
                ? "oui (simulé)"
                : "non"}
          </span>
        </Step>
        <Step number="02" icon="eye" title="Observation originale simulée">
          <ul className="observations">
            {event.observations.map((o) => (
              <li key={o.object}>
                <div className="observation-top">
                  <b>
                    <Icon name={objectIcon(o.object)} size={16} />
                    {o.object}
                  </b>
                  <span className={o.state}>{labels[o.state]}</span>
                </div>
                <div className="confidence">
                  <span className="confidence-track" aria-hidden="true">
                    <span style={{ width: `${(o.confidence ?? 0) * 100}%` }} />
                  </span>
                  <small>
                    {o.confidence === null
                      ? "Confiance inconnue"
                      : `Confiance ${percent(o.confidence * 100)}`}
                  </small>
                </div>
              </li>
            ))}
          </ul>
          <p className="chart-footnote">
            Échelle simulée de confiance : 0–100 %. Non repéré ne signifie pas
            oublié.
          </p>
        </Step>
        <Step number="03" icon="chart" title="Décision et justification">
          <p>
            <b>{event.decision}</b>
          </p>
          <p>{event.reason}</p>
        </Step>
        <Step number="04" icon="bell" title="Notification">
          <div className="notification-preview">
            <Icon name="bell" size={18} />
            <p>{event.alert?.message ?? "Aucune notification émise."}</p>
          </div>
        </Step>
        <Step number="05" icon="message" title="Réponse">
          <p>Réponse : {event.response ?? "Non renseignée"}</p>
          <p className="muted">
            Utilité explicite :{" "}
            {event.usefulness === null
              ? "Non évaluée"
              : event.usefulness === "useful"
                ? "Utile"
                : "Non utile"}
          </p>
        </Step>
        <Step number="06" icon="edit" title="Corrections utilisateur">
          {event.corrections.length ? (
            <ul className="corrections">
              {event.corrections.map((c, i) => (
                <li key={i}>
                  {c.object} : {labels[c.state]} · {formatEventDate(c.at)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">
              Aucune correction. L’observation originale est conservée.
            </p>
          )}
          {editing ? (
            <form
              className="correction-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await mutate(
                    (api) => api.correctObservation(event.id, object, state),
                    "Correction enregistrée dans la simulation.",
                  )
                )
                  setEditing(false);
              }}
            >
              <label>
                Objet
                <select
                  value={object}
                  onChange={(e) => setObject(e.target.value)}
                >
                  {event.observations.map((o) => (
                    <option key={o.object}>{o.object}</option>
                  ))}
                </select>
              </label>
              <label>
                État corrigé
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value as ObservationState)}
                >
                  {Object.entries(labels).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <div className="actions">
                <button disabled={busy}>
                  <Icon name="check" size={17} />
                  Enregistrer la correction
                </button>
                <button
                  type="button"
                  className="secondary"
                  disabled={busy}
                  onClick={() => setEditing(false)}
                >
                  Annuler
                </button>
              </div>
            </form>
          ) : (
            <button
              disabled={busy || !event.observations.length}
              onClick={() => setEditing(true)}
            >
              <Icon name="edit" size={17} />
              Corriger une observation
            </button>
          )}
        </Step>
      </div>
    </section>
  );
}
