"use client";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "./provider";
import { Kpis, Period } from "./analytics";
import { filterEvents } from "../lib/analytics";
import { formatEventDate } from "../lib/chart-data";
import { Icon, objectIcon } from "./icon";
import {
  ActivityChart,
  CategoryChart,
  DepartureChart,
  EmptyState,
  EvaluationChart,
} from "./charts";
export function Dashboard({ analytics = false }: { analytics?: boolean }) {
  const { data, error } = useStore(),
    [period, setPeriod] = useState("all");
  const events = filterEvents(data?.events ?? [], period),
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
          <h1>
            {analytics ? "Indicateurs" : "Vue d’ensemble"}
            <span className="title-dot" />
          </h1>
          <p>
            {analytics
              ? "Des observations aux indicateurs, en toute transparence."
              : "L’essentiel de votre activité, et les raisons derrière chaque alerte."}
          </p>
        </div>
        <Period value={period} onChange={setPeriod} />
      </div>
      <div className="source-line">
        <Icon name="layers" size={14} />
        <span>Scénarios synthétiques</span>
        <span className="separator">/</span>
        <span>Référence : 8 décembre 2026</span>
        <span className="separator">/</span>
        <span>Africa/Casablanca</span>
      </div>
      {!data ? (
        <div className="panel loading-state">
          <Icon name="layers" />
          <p>
            {error ? "Données indisponibles." : "Chargement de la simulation…"}
          </p>
        </div>
      ) : (
        <>
          <Kpis events={events} />
          {!events.length && (
            <div className="empty-banner">
              <Icon name="info" />
              <span>Aucun événement sur cette période.</span>
              <Link href="/reglages">
                Gérer la démonstration <Icon name="arrow" size={16} />
              </Link>
            </div>
          )}
          <div className={analytics ? "analytics-activity" : "dashboard-grid"}>
            <ActivityChart events={events} period={period} />
            {!analytics && (
              <section className="panel recommendation">
                <div className="section-heading">
                  <span className="icon-tile accent">
                    <Icon
                      name={objectIcon(latest?.alert?.category)}
                      size={23}
                    />
                  </span>
                  <span className="subtle-badge">
                    {latest ? "Vérification proposée" : "Aucune notification"}
                  </span>
                </div>
                <p className="eyebrow">DERNIÈRE RECOMMANDATION SIMULÉE</p>
                <h2>
                  {latest?.alert?.message ??
                    "Tout est calme pour cette période"}
                </h2>
                <p>
                  {latest?.reason ??
                    "Aucune alerte n’est disponible dans cet historique. Les indicateurs restent calculés sur les données présentes."}
                </p>
                {latest && (
                  <>
                    <div className="recommendation-meta">
                      <Icon name="clock" size={14} />
                      {formatEventDate(latest.occurredAt)}
                    </div>
                    <Link
                      className="button"
                      href={`/historique?event=${latest.id}`}
                    >
                      Comprendre cet événement <Icon name="arrow" size={17} />
                    </Link>
                  </>
                )}
                <div className="reassurance">
                  <Icon name="info" size={15} />
                  <small>
                    Une observation hors champ ne prouve pas un oubli.
                  </small>
                </div>
              </section>
            )}
          </div>
          {analytics ? (
            <>
              <div className="two-col analytics-grid">
                <CategoryChart events={events} />
                <DepartureChart events={events} />
              </div>
              <EvaluationChart events={events} />
              <section className="panel methodology">
                <span className="icon-tile">
                  <Icon name="info" />
                </span>
                <div>
                  <h2>Comment lire ces chiffres ?</h2>
                  <p>
                    Utilité = évaluations « utile » / évaluations explicites.
                    Couverture = alertes évaluées / alertes émises. Les
                    corrections restent séparées des observations et ne
                    modifient pas ces évaluations.
                  </p>
                  <p className="muted">
                    Ensemble filtré complet de la simulation, sans pagination.
                    Définitions à valider avec Data ; aucun indicateur ne mesure
                    la précision du modèle.
                  </p>
                </div>
              </section>
            </>
          ) : (
            <section className="panel recent-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">LE JOURNAL DE VOTRE ASSISTANT</p>
                  <h2>Événements récents</h2>
                </div>
                <Link className="text-link" href="/historique">
                  Tout l’historique <Icon name="arrow" size={16} />
                </Link>
              </div>
              {events.length ? (
                events.slice(0, 4).map((e) => (
                  <Link
                    className="event-row"
                    key={e.id}
                    href={`/historique?event=${e.id}`}
                  >
                    <span className="event-object">
                      <span className="icon-tile">
                        <Icon name={objectIcon(e.alert?.category)} />
                      </span>
                      <span>
                        <b>{e.alert?.category ?? "Observation sans alerte"}</b>
                        <small>
                          <time dateTime={e.occurredAt}>
                            {formatEventDate(e.occurredAt)}
                          </time>{" "}
                          · {e.source}
                        </small>
                      </span>
                    </span>
                    <span className="event-state">
                      <span
                        className={`status-pill ${e.alert ? "attention" : ""}`}
                      >
                        {e.corrections.length
                          ? "Correction utilisateur"
                          : e.alert
                            ? "Vérification proposée"
                            : "Aucune notification"}
                      </span>
                      <Icon name="arrow" size={17} />
                    </span>
                  </Link>
                ))
              ) : (
                <EmptyState
                  title="Votre journal est vide"
                  description="Aucun événement disponible. Vous pouvez recréer les données fictives depuis les réglages, si vous souhaitez rejouer la démonstration."
                />
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}
