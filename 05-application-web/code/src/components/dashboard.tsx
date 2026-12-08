"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "./provider";
import { Bars, Kpis, Period } from "./analytics";
import { filterEvents, metrics } from "../lib/analytics";
export function Dashboard({ analytics = false }: { analytics?: boolean }) {
  const { data, error } = useStore(),
    [period, setPeriod] = useState("all");
  const events = filterEvents(data?.events ?? [], period),
    m = metrics(events),
    latest = events.find((e) => e.alert);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            {analytics
              ? "COMPRENDRE L’ACTIVITÉ"
              : "VOTRE ASSISTANT, EN UN REGARD"}
          </p>
          <h1>{analytics ? "Indicateurs" : "Vue d’ensemble"}</h1>
          <p>
            Scénarios synthétiques · référence : 8 décembre 2026 ·
            Africa/Casablanca
          </p>
        </div>
        <Period value={period} onChange={setPeriod} />
      </div>
      {!data ? (
        <p>
          {error ? "Données indisponibles." : "Chargement de la simulation…"}
        </p>
      ) : (
        <>
          <Kpis events={events} />
          {!events.length && (
            <p className="empty">Aucun événement sur cette période.</p>
          )}
          <div className="two-col">
            <Bars
              title={analytics ? "Types d’alertes" : "Activité des alertes"}
              values={analytics ? m.categories : m.activity}
              unit="alertes"
              description="Nombre de notifications distinctes sur la période sélectionnée."
            />
            {analytics ? (
              <Bars
                title="Routines de départ"
                values={m.routines}
                unit="départs datés"
                description="Heures locales des indices de départ. Cet échantillon ne démontre pas une habitude."
              />
            ) : (
              <section className="panel recommendation">
                <p className="eyebrow">DERNIÈRE RECOMMANDATION SIMULÉE</p>
                <h2>{latest?.alert?.message ?? "Aucune alerte à afficher"}</h2>
                <p>
                  {latest?.reason ??
                    "L’historique est vide pour cette période."}
                </p>
                {latest && (
                  <Link
                    className="button"
                    href={`/historique?event=${latest.id}`}
                  >
                    Comprendre cet événement →
                  </Link>
                )}
                <small>
                  Une observation hors champ ne prouve pas un oubli.
                </small>
              </section>
            )}
          </div>
          {analytics ? (
            <section className="panel">
              <h2>Comment lire ces chiffres ?</h2>
              <p>
                Utilité = évaluations « utile » / évaluations explicites. Une
                réponse « Ignorer » ou « Rappeler » ne constitue pas une
                évaluation.
              </p>
              <p>
                Couverture = alertes évaluées / alertes émises. Les corrections
                restent séparées des observations et ne modifient pas ces
                évaluations.
              </p>
              <p className="muted">
                Calculs sur l’ensemble filtré de la simulation, sans pagination.
                Définitions à valider avec Data.
              </p>
            </section>
          ) : (
            <section className="panel">
              <div className="section-heading">
                <h2>Événements récents</h2>
                <Link href="/historique">Tout l’historique →</Link>
              </div>
              {events.slice(0, 4).map((e) => (
                <Link
                  className="event-row"
                  key={e.id}
                  href={`/historique?event=${e.id}`}
                >
                  <span>
                    <b>{e.alert?.category ?? "Observation sans alerte"}</b>
                    <small>
                      {e.occurredAt.slice(0, 10)} · {e.source}
                    </small>
                  </span>
                  <span>
                    {e.alert ? "Vérification proposée" : "Aucune notification"}{" "}
                    →
                  </span>
                </Link>
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}
