"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "./provider";
import { filterEvents, timezone } from "../lib/analytics";
import { Period } from "./analytics";
import type { EventView, ObservationState } from "../lib/types";
const labels: Record<ObservationState, string> = {
  seen: "Repéré",
  not_seen: "Non repéré dans le champ",
  unknown: "Inconnu",
};
function date(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: timezone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}
export function History() {
  const { data, error } = useStore(),
    [period, setPeriod] = useState("all"),
    [category, setCategory] = useState("all");
  const params = useSearchParams(),
    activeId = params.get("event"),
    router = useRouter();
  const events = filterEvents(data?.events ?? [], period, category),
    event = events.find((e) => e.id === activeId);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">OBSERVER · COMPRENDRE · CORRIGER</p>
          <h1>Historique</h1>
          <p>
            Ce qui a été vu, proposé et répondu. Toutes les données sont
            fictives.
          </p>
        </div>
        <Period value={period} onChange={setPeriod} />
      </div>
      <div className="filters">
        <label>
          Type d’alerte{" "}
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
          {events.length} événement(s) · {timezone}
        </span>
      </div>
      {!data ? (
        <p>{error ? "Historique indisponible." : "Chargement…"}</p>
      ) : (
        <div className="history-grid">
          <section className="panel event-list" aria-label="Événements">
            {!events.length && (
              <p className="empty">Aucun événement sur cette période.</p>
            )}
            {events.map((e) => (
              <button
                key={e.id}
                className={`event-card ${activeId === e.id ? "selected" : ""}`}
                onClick={() =>
                  router.replace(
                    `/historique?event=${encodeURIComponent(e.id)}`,
                    { scroll: false },
                  )
                }
                aria-pressed={activeId === e.id}
              >
                <small>{date(e.occurredAt)}</small>
                <b>{e.alert?.message ?? "Observation sans alerte"}</b>
                <span>
                  {e.corrections.length
                    ? `${e.corrections.length} correction(s) utilisateur`
                    : (e.response ?? "Réponse non renseignée")}
                </span>
              </button>
            ))}
          </section>
          {event ? (
            <Detail key={event.id} event={event} />
          ) : (
            <section className="panel empty">
              Sélectionnez un événement pour comprendre son contexte et corriger
              une observation.
            </section>
          )}
        </div>
      )}
    </>
  );
}
function Detail({ event }: { event: EventView }) {
  const { busy, mutate } = useStore(),
    [editing, setEditing] = useState(false),
    [object, setObject] = useState(event.observations[0]?.object ?? ""),
    [state, setState] = useState<ObservationState>("seen");
  return (
    <section className="panel detail">
      <p className="eyebrow">DÉTAIL · {event.id}</p>
      <h2>{event.alert?.category ?? "Observation"}</h2>
      <p>
        {date(event.occurredAt)} · {event.source}
      </p>
      <h3>Contexte</h3>
      <p>{event.context}</p>
      <p>
        Départ détecté :{" "}
        {event.departureDetected === null
          ? "inconnu"
          : event.departureDetected
            ? "oui (simulé)"
            : "non"}
      </p>
      <h3>Observation originale simulée</h3>
      <ul className="observations">
        {event.observations.map((o) => (
          <li key={o.object}>
            <b>{o.object}</b>
            <span className={o.state}>{labels[o.state]}</span>
            <small>
              {o.confidence === null
                ? "Confiance inconnue"
                : `Confiance ${Math.round(o.confidence * 100)} %`}
            </small>
          </li>
        ))}
      </ul>
      <h3>Décision et justification</h3>
      <p>
        <b>{event.decision}</b>
      </p>
      <p>{event.reason}</p>
      <h3>Notification et réponse</h3>
      <p>{event.alert?.message ?? "Aucune notification émise."}</p>
      <p>Réponse : {event.response ?? "Non renseignée"}</p>
      <p>
        Utilité explicite :{" "}
        {event.usefulness === null
          ? "Non évaluée"
          : event.usefulness === "useful"
            ? "Utile"
            : "Non utile"}
      </p>
      <h3>Corrections utilisateur</h3>
      {event.corrections.length ? (
        <ul>
          {event.corrections.map((c, i) => (
            <li key={i}>
              {c.object} : {labels[c.state]} · {date(c.at)}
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
            <select value={object} onChange={(e) => setObject(e.target.value)}>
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
            <button disabled={busy}>Enregistrer la correction</button>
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
          Corriger une observation
        </button>
      )}
    </section>
  );
}
