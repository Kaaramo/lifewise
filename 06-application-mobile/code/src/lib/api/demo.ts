/**
 * Implémentation de démonstration, en mémoire, du scénario pilote. Sert sans serveur (`extra.modeDemo` ou
 * EXPO_PUBLIC_MODE_DEMO=1), au rendu web de vérification et aux tests. Elle reproduit les effets que le serveur
 * aura : une réponse ferme l'alerte, « Je l'ai » fait passer l'objet à « Vu », la pause change l'état de collecte.
 */
import {
  alerteDuJour,
  alertesInitiales,
  analyses,
  etatInitial,
  historiqueInitial,
  reglagesInitiaux,
  reponseQuestion,
} from '../demo/donnees';
import type { AlertePassee, ElementAlertes, EtatServeur, Historique, Reglages } from '../contrat/schemas';
import { ErreurApi, type ApiLifewise } from './types';

interface EtatDemo {
  etat: EtatServeur;
  alerteDuJour: AlertePassee;
  alertes: ElementAlertes[];
  historique: Historique;
  reglages: Reglages;
}

function attendre(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function copie<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

/** Code que la démonstration refuse, pour montrer l'état « code refusé ». */
export const CODE_REFUSE_DEMO = '000000';

export function creerApiDemo(options: { latence?: number } = {}): ApiLifewise {
  const latence = options.latence ?? 250;
  const donnees: EtatDemo = {
    etat: etatInitial(),
    alerteDuJour: alerteDuJour(),
    alertes: alertesInitiales(),
    historique: historiqueInitial(),
    reglages: reglagesInitiaux(),
  };

  function synchroniserCollecte(): void {
    const r = donnees.reglages;
    const enPause = r.pause_jusqua !== null && new Date(r.pause_jusqua).getTime() > Date.now();
    donnees.etat.collecte = !r.collecte_active ? 'arretee' : enPause ? 'pause' : 'active';
    donnees.etat.pause_jusqua = enPause ? r.pause_jusqua : null;
    donnees.etat.objets_suivis = r.objets;
    donnees.etat.observations = donnees.etat.observations.filter((o) => r.objets.includes(o.label));
  }

  return {
    async sante() {
      await attendre(latence);
      return true;
    },

    async relier(code) {
      await attendre(latence * 2);
      if (code === CODE_REFUSE_DEMO) throw new ErreurApi('code_refuse');
      return { jeton: 'jeton-demo', nomBoitier: "Boîtier de l'entrée" };
    },

    async etat() {
      await attendre(latence);
      synchroniserCollecte();
      return copie(donnees.etat);
    },

    async alertesEnAttente() {
      await attendre(latence / 2);
      if (donnees.etat.collecte !== 'active') return [];
      return donnees.alerteDuJour.reponse === null ? [copie(donnees.alerteDuJour.decision)] : [];
    },

    async alertes() {
      await attendre(latence);
      return copie([donnees.alerteDuJour, ...donnees.alertes]);
    },

    async repondre(m) {
      await attendre(latence);
      if (m.decision_id !== donnees.alerteDuJour.decision.id) return;
      if (donnees.alerteDuJour.reponse !== null) return; // même id renvoyé : appliqué une seule fois
      donnees.alerteDuJour.reponse = m.action;
      donnees.alerteDuJour.repondue_a = m.timestamp;
      if (m.action === 'confirm') {
        const vus = donnees.etat.observations.map((o) =>
          donnees.alerteDuJour.decision.missing_objects.includes(o.label) ? { ...o, etat: 'vu' as const } : o,
        );
        donnees.etat.observations = vus;
        donnees.alerteDuJour.observations = vus;
      }
    },

    async historique() {
      await attendre(latence);
      return copie(donnees.historique);
    },

    async reglages() {
      await attendre(latence);
      return copie(donnees.reglages);
    },

    async modifierReglages(p) {
      await attendre(latence);
      donnees.reglages = { ...donnees.reglages, ...copie(p) };
      synchroniserCollecte();
      return copie(donnees.reglages);
    },

    async effacerHistorique() {
      await attendre(latence);
      donnees.historique = {
        jours: donnees.historique.jours.map((j) => ({ ...j, depart: null, etat: null })),
        habitude: null,
        evenements: [],
      };
      donnees.alertes = [];
    },

    async corriger() {
      await attendre(latence);
    },

    async question() {
      await attendre(latence * 6);
      if (!donnees.reglages.consentements.habitudes) throw new ErreurApi('non_autorise');
      return copie(reponseQuestion);
    },

    async envoyerImage() {
      await attendre(latence * 2);
      return { personne: 0.97, porteOuverte: true, cadrePersonne: { x: 0.02, y: 0.16, l: 0.55, h: 0.67 } };
    },

    async analyser(_uri, modele) {
      await attendre(modele === 'yolo-world' ? latence : latence * 8);
      return copie(analyses[modele]);
    },
  };
}
