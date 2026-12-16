"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useId, useRef, useState } from "react";
import { useStore } from "./provider";
import { Icon, type IconName } from "./icon";
const links: [string, string, IconName][] = [
  ["/", "Vue d’ensemble", "overview"],
  ["/historique", "Historique", "history"],
  ["/indicateurs", "Indicateurs", "chart"],
  ["/reglages", "Réglages", "settings"],
];
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(),
    { error, notice, reload } = useStore();
  const mock =
    !process.env.NEXT_PUBLIC_LIFEWISE_MODE ||
    process.env.NEXT_PUBLIC_LIFEWISE_MODE === "mock";
  return (
    <div className="workspace">
      <a className="skip" href="#main">
        Aller au contenu
      </a>
      <aside>
        <Link className="brand" href="/" aria-label="LIFEWISE · Accueil">
          <Image
            src="/lifewise-logo.svg"
            alt="LIFEWISE"
            width={837}
            height={256}
            unoptimized
          />
          <small>ASSISTANT CONTEXTUEL</small>
        </Link>
        <p className="eyebrow">ESPACE PERSONNEL</p>
        <nav aria-label="Navigation principale">
          {links.map(([href, label, icon]) => (
            <Link
              href={href}
              key={href}
              aria-current={path === href ? "page" : undefined}
            >
              <Icon name={icon} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="aside-note">
          <Icon name="shield" />
          <b>{mock ? "Votre espace de démo" : "Connexion non intégrée"}</b>
          <p>Aucune caméra ni donnée personnelle. Vous gardez la main.</p>
          <span className="local-label">Stockage dans ce navigateur</span>
        </div>
      </aside>
      <div className="main-wrap">
        <header>
          <span className="breadcrumb">
            <Icon name="layers" size={16} /> Espace personnel <span>/</span>{" "}
            <b>{links.find(([href]) => href === path)?.[1]}</b>
          </span>
          <span className="badge">
            <span className="dot" />
            {mock
              ? "Simulation — données fictives"
              : "API réelle — indisponible"}
          </span>
        </header>
        <main id="main">
          {error && (
            <div className="error" role="alert">
              <div className="feedback-text">
                <Icon name="info" />
                <span>{error}</span>
              </div>
              <div className="actions">
                <button onClick={reload}>Réessayer</button>
                {mock && (
                  <ConfirmButton
                    label="Réinitialiser la démo"
                    title="Remplacer les données de simulation ?"
                    description="Les corrections et réglages synthétiques seront remplacés. Aucune donnée réelle n’est concernée."
                    action={(api) => api.resetDemo()}
                    success="Démo réinitialisée."
                  />
                )}
              </div>
            </div>
          )}
          <div role="status" aria-live="polite">
            {notice && (
              <p className="notice">
                <Icon name="check" />
                <span>{notice}</span>
              </p>
            )}
          </div>
          {children}
        </main>
        <footer>
          LIFEWISE · Projet Computer Vision · Module 05{" "}
          <span>Traitement réel non connecté</span>
        </footer>
      </div>
    </div>
  );
}
export function ConfirmButton({
  label,
  title,
  description,
  action,
  success,
  destructive = false,
}: {
  label: string;
  title: string;
  description: string;
  action: Parameters<ReturnType<typeof useStore>["mutate"]>[0];
  success: string;
  destructive?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    cancel = useRef<HTMLButtonElement>(null),
    { mutate, busy } = useStore();
  const [failure, setFailure] = useState(false);
  const titleId = useId(),
    descriptionId = useId();
  return (
    <>
      <button
        type="button"
        className={destructive ? "danger-outline" : "secondary"}
        disabled={busy}
        onClick={() => {
          setFailure(false);
          ref.current?.showModal();
          cancel.current?.focus();
        }}
      >
        <Icon name={destructive ? "trash" : "reset"} size={17} />
        {label}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        <span
          className={`icon-tile dialog-icon ${destructive ? "destructive" : ""}`}
        >
          <Icon name={destructive ? "trash" : "reset"} size={24} />
        </span>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        {failure && (
          <p role="alert">
            Action impossible. Fermez ce dialogue pour consulter l’erreur.
          </p>
        )}
        <div className="actions">
          <button
            ref={cancel}
            type="button"
            className="secondary"
            disabled={busy}
            onClick={() => ref.current?.close()}
          >
            Annuler
          </button>
          <button
            type="button"
            className="danger"
            disabled={busy}
            onClick={async () => {
              if (await mutate(action, success)) ref.current?.close();
              else setFailure(true);
            }}
          >
            {busy ? "En cours…" : "Confirmer"}
          </button>
        </div>
      </dialog>
    </>
  );
}
