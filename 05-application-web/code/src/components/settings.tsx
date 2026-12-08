"use client";
import { useState } from "react";
import { useStore } from "./provider";
import { ConfirmButton } from "./shell";
import { validateSettings } from "../lib/api";
import type { Settings as SettingsType } from "../lib/types";
export function Settings() {
  const { data, error } = useStore();
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">GARDER LA MAIN</p>
          <h1>Réglages</h1>
          <p>
            Vos préférences de démonstration, enregistrées dans ce navigateur.
          </p>
        </div>
      </div>
      {data ? (
        <SettingsForm
          key={JSON.stringify(data.settings)}
          initial={data.settings}
        />
      ) : (
        <p>{error ? "Réglages indisponibles." : "Chargement…"}</p>
      )}
      <section className="panel">
        <h2>Confidentialité et portée</h2>
        <p>
          Cette simulation contient uniquement des scénarios synthétiques. Vos
          modifications restent dans le stockage local de ce navigateur. Les
          réglages ne pilotent aucun capteur réel.
        </p>
        <p>
          Le traitement local est un objectif du système LIFEWISE. La
          conservation et la suppression côté backend restent à confirmer avec
          Data. Aucune suppression de sauvegarde ou d’image réelle n’est
          effectuée ici.
        </p>
      </section>
      <section className="panel danger-zone">
        <h2>Supprimer l’historique de simulation</h2>
        <p>
          Efface les événements et corrections de cette démo dans ce navigateur.
          Les réglages sont conservés. L’historique restera vide après
          rechargement.
        </p>
        <ConfirmButton
          label="Supprimer l’historique de simulation"
          title="Supprimer les événements fictifs ?"
          description="Tous les événements et corrections de cette simulation seront effacés de ce navigateur. Cette action est irréversible. Les réglages sont conservés."
          action={(api) => api.deleteHistory()}
          success="Historique de simulation supprimé et état vide relu."
        />
      </section>
      <section className="panel">
        <h2>Rejouer la démonstration</h2>
        <p>
          Action distincte : remplace les données et réglages locaux par les
          scénarios synthétiques initiaux.
        </p>
        <ConfirmButton
          label="Réinitialiser les données de démonstration"
          title="Recommencer la démo ?"
          description="Les corrections et réglages synthétiques seront remplacés par les valeurs initiales."
          action={(api) => api.resetDemo()}
          success="Données de démonstration réinitialisées."
        />
      </section>
    </>
  );
}
function SettingsForm({ initial }: { initial: SettingsType }) {
  const [settings, setSettings] = useState(initial),
    [validation, setValidation] = useState(""),
    { mutate, busy } = useStore();
  return (
    <form
      className="panel settings-form"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          validateSettings(settings);
          setValidation("");
          await mutate(
            (api) => api.updateSettings(settings),
            "Réglages de simulation enregistrés et relus.",
          );
        } catch (e) {
          setValidation(e instanceof Error ? e.message : "Réglages invalides.");
        }
      }}
    >
      <h2>Fonctionnement simulé</h2>
      <label>
        Fréquence des alertes
        <select
          value={settings.frequency}
          onChange={(e) =>
            setSettings({
              ...settings,
              frequency: e.target.value as SettingsType["frequency"],
            })
          }
        >
          <option value="normal">Normale (démo)</option>
          <option value="reduced">Réduite (démo)</option>
        </select>
      </label>
      <div className="two-col">
        <label>
          Début
          <input
            type="time"
            required
            value={settings.activeStart}
            onChange={(e) =>
              setSettings({ ...settings, activeStart: e.target.value })
            }
          />
        </label>
        <label>
          Fin
          <input
            type="time"
            required
            value={settings.activeEnd}
            onChange={(e) =>
              setSettings({ ...settings, activeEnd: e.target.value })
            }
          />
        </label>
      </div>
      <p className="muted">
        Fuseau : {settings.timezone}. Début avant fin ; plages nocturnes non
        prises en charge. Ces préférences ne génèrent pas de nouvelles alertes.
      </p>
      {validation && (
        <p role="alert" className="error">
          {validation}
        </p>
      )}
      <button disabled={busy}>
        {busy ? "Enregistrement…" : "Enregistrer les réglages"}
      </button>
    </form>
  );
}
