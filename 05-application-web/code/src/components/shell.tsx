"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useStore } from "./provider";
const links = [
  ["/", "Vue d’ensemble", "01"],
  ["/historique", "Historique", "02"],
  ["/indicateurs", "Indicateurs", "03"],
  ["/reglages", "Réglages", "04"],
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
        <Link className="brand" href="/">
          LIFE<span>WISE</span>
          <small>ASSISTANT CONTEXTUEL</small>
        </Link>
        <p className="eyebrow">ESPACE PERSONNEL</p>
        <nav aria-label="Navigation principale">
          {links.map(([href, label, num]) => (
            <Link
              href={href}
              key={href}
              aria-current={path === href ? "page" : undefined}
            >
              <span>{num}</span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="aside-note">
          <span className="dot" />{" "}
          {mock ? "Environnement de démonstration" : "Connexion non intégrée"}
          <p>Aucune caméra ni donnée personnelle dans cette démo.</p>
        </div>
      </aside>
      <div className="main-wrap">
        <header>
          <span>
            Tableau de bord / {links.find(([href]) => href === path)?.[1]}
          </span>
          <span className="badge">
            {mock
              ? "Simulation — données fictives"
              : "API réelle — indisponible"}
          </span>
        </header>
        <main id="main">
          {error && (
            <div className="error" role="alert">
              {error} <button onClick={reload}>Réessayer</button>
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
          )}
          <div role="status" aria-live="polite">
            {notice && <p className="notice">{notice}</p>}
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
}: {
  label: string;
  title: string;
  description: string;
  action: Parameters<ReturnType<typeof useStore>["mutate"]>[0];
  success: string;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    cancel = useRef<HTMLButtonElement>(null),
    { mutate, busy } = useStore();
  const [failure, setFailure] = useState(false);
  return (
    <>
      <button
        type="button"
        className="secondary"
        disabled={busy}
        onClick={() => {
          setFailure(false);
          ref.current?.showModal();
          cancel.current?.focus();
        }}
      >
        {label}
      </button>
      <dialog
        ref={ref}
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        <h2>{title}</h2>
        <p>{description}</p>
        {failure && (
          <p role="alert">
            Action impossible. Fermez ce dialogue pour consulter l’erreur.
          </p>
        )}
        <div className="actions">
          <button
            ref={cancel}
            type="button"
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
