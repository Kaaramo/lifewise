"use client";
import { useId, useState } from "react";
import { useStore } from "./provider";
import { ConfirmButton } from "./shell";
import { validateSettings } from "../lib/api";
import { Icon } from "./icon";
import type { Settings as SettingsType } from "../lib/types";
export function Settings() {
  const { data, error } = useStore();
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">GARDER LA MAIN</p>
          <h1>
            Réglages
            <span className="title-dot" />
          </h1>
          <p>Un assistant à votre rythme. Des données sous votre contrôle.</p>
        </div>
        <span className="subtle-badge">
          <Icon name="shield" size={15} />
          Préférences locales
        </span>
      </div>
      <div className="simulation-note">
        <Icon name="info" size={19} />
        <div>
          <b>Vous configurez la démonstration</b>
          <p>
            Ces réglages sont enregistrés dans ce navigateur et ne pilotent
            aucun capteur réel.
          </p>
        </div>
      </div>
      <div className="settings-layout">
        <div className="settings-primary">
          {data ? (
            <SettingsForm
              key={JSON.stringify(data.settings)}
              initial={data.settings}
            />
          ) : (
            <p>{error ? "Réglages indisponibles." : "Chargement…"}</p>
          )}
          <section className="panel privacy-panel">
            <div className="panel-title">
              <span className="icon-tile">
                <Icon name="shield" />
              </span>
              <div>
                <p className="eyebrow">VOS DONNÉES</p>
                <h2>Confidentialité et portée</h2>
              </div>
            </div>
            <p>
              Cette simulation contient uniquement des scénarios synthétiques.
              Vos modifications restent dans le stockage local de ce navigateur.
            </p>
            <ul className="privacy-facts">
              <li>
                <Icon name="check" size={16} />
                Aucune image ni donnée personnelle réelle
              </li>
              <li>
                <Icon name="check" size={16} />
                Corrections distinctes des observations originales
              </li>
              <li>
                <Icon name="check" size={16} />
                Suppression de démo persistante après rechargement
              </li>
            </ul>
            <p className="muted">
              Le traitement local est un objectif du système LIFEWISE. La
              conservation et la suppression côté backend restent à confirmer
              avec Data. Aucune sauvegarde ou image réelle n’est effacée ici.
            </p>
          </section>
        </div>
        <div className="settings-secondary">
          <section className="panel danger-zone">
            <span className="icon-tile destructive">
              <Icon name="trash" />
            </span>
            <p className="eyebrow">GESTION DE L’HISTORIQUE</p>
            <h2>Supprimer l’historique de simulation</h2>
            <p>
              Efface les événements et corrections de cette démo dans ce
              navigateur. Les réglages sont conservés. L’historique restera vide
              après rechargement.
            </p>
            <ConfirmButton
              destructive
              label="Supprimer l’historique de simulation"
              title="Supprimer les événements fictifs ?"
              description="Tous les événements et corrections de cette simulation seront effacés de ce navigateur. Cette action est irréversible. Les réglages sont conservés."
              action={(api) => api.deleteHistory()}
              success="Historique de simulation supprimé et état vide relu."
            />
          </section>
          <section className="panel reset-panel">
            <span className="icon-tile">
              <Icon name="reset" />
            </span>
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
          <div className="local-disclaimer">
            <Icon name="layers" size={16} />
            <span>
              Simulation uniquement
              <br />
              Intégration réelle non disponible
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
function SettingsForm({ initial }: { initial: SettingsType }) {
  const [settings, setSettings] = useState(initial),
    [validation, setValidation] = useState(""),
    { mutate, busy } = useStore();
  const helpId = useId(),
    errorId = useId();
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
      <div className="panel-title">
        <span className="icon-tile accent">
          <Icon name="settings" />
        </span>
        <div>
          <p className="eyebrow">PRÉFÉRENCES</p>
          <h2>Fonctionnement simulé</h2>
        </div>
      </div>
      <fieldset disabled={busy}>
        <legend className="sr-only">
          Fréquence et plage de fonctionnement
        </legend>
        <div className="setting-section">
          <div className="setting-label">
            <Icon name="bell" size={18} />
            <div>
              <h3>À quel rythme ?</h3>
              <p>
                Préférence de fréquence, sans génération de nouvelles alertes.
              </p>
            </div>
          </div>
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
        </div>
        <div className="setting-section">
          <div className="setting-label">
            <Icon name="clock" size={18} />
            <div>
              <h3>Votre plage de fonctionnement</h3>
              <p>Heures locales · {settings.timezone}</p>
            </div>
          </div>
          <div className="time-fields">
            <label>
              Début
              <input
                type="time"
                required
                value={settings.activeStart}
                aria-invalid={!!validation}
                aria-describedby={`${helpId}${validation ? ` ${errorId}` : ""}`}
                onChange={(e) =>
                  setSettings({ ...settings, activeStart: e.target.value })
                }
              />
            </label>
            <span className="time-separator">→</span>
            <label>
              Fin
              <input
                type="time"
                required
                value={settings.activeEnd}
                aria-invalid={!!validation}
                aria-describedby={`${helpId}${validation ? ` ${errorId}` : ""}`}
                onChange={(e) =>
                  setSettings({ ...settings, activeEnd: e.target.value })
                }
              />
            </label>
          </div>
          <p id={helpId} className="chart-footnote">
            Début avant fin ; les plages nocturnes ne sont pas prises en charge.
          </p>
        </div>
      </fieldset>
      {validation && (
        <p id={errorId} role="alert" className="error">
          <Icon name="info" />
          {validation}
        </p>
      )}
      <div className="save-settings">
        <small>
          <Icon name="shield" size={14} />
          Enregistré dans ce navigateur
        </small>
        <button disabled={busy}>
          <Icon name="check" size={17} />
          {busy ? "Enregistrement…" : "Enregistrer les réglages"}
        </button>
      </div>
    </form>
  );
}
