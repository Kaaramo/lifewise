/**
 * Adaptateur de l'API commune du backend (sous-équipe 4, FastAPI, `04-decision-backend/code/api`, routes
 * `/api/v1/...`). Il traduit les appels de l'application vers les routes réelles et les réponses du backend vers les
 * formes de l'application, validées par Zod comme le reste.
 *
 * Ce que le backend ne garde pas encore (fin de pause, jours de la plage, durée de conservation, détail des
 * consentements) reste mémorisé sur le téléphone. Le backend n'a qu'un interrupteur de collecte (`collection_active`
 * est un alias de `collection_enabled`) : le téléphone retient si la collecte est arrêtée ou en pause, et le backend
 * reçoit seulement « ouverte » ou « fermée ». Le backend n'a pas de liaison par code ni de jeton : la liaison
 * vérifie qu'il répond. Une correction ne porte que sur un objet que la vision a vu. La question en langage naturel, l'envoi d'image et le laboratoire vision n'ont pas encore de
 * route : ils répondent « indisponible », que les écrans savent déjà afficher.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import { nomsObjets } from '../../textes';
import {
  consentementsSchema,
  conservationSchema,
  decisionSchema,
  labelSchema,
  type Action,
  type AlertePassee,
  type Consentements,
  type Conservation,
  type Decision,
  type EtatObjet,
  type EtatServeur,
  type Historique,
  type Label,
  type Reglages,
} from '../contrat/schemas';
import { lireConservation, lireEtatLocal } from '../stockage';
import { DELAIS, ErreurApi, type ApiLifewise } from './types';

const PREFIXE = '/api/v1';
export const CLE_COMPLEMENT = 'lifewise.complement_backend';
const TOUS_LES_JOURS = [0, 1, 2, 3, 4, 5, 6];

/* --------------------------------------------------------------------------------------------------------------- */
/* Formes renvoyées par le backend (models.py et database.py de la branche du backend).                            */
/* --------------------------------------------------------------------------------------------------------------- */

const date = z.string().min(1);

export const alerteBackendSchema = z.object({
  id: z.string().min(1),
  decision_id: z.string().min(1),
  event_id: z.string().min(1),
  item: z.string().nullable().optional(),
  message: z.string(),
  justification: z.string(),
  status: z.enum(['pending', 'reminded', 'ignored', 'confirmed']),
  remind_at: date.nullable().optional(),
  last_action: z.string().nullable().optional(),
  responded_at: date.nullable().optional(),
  created_at: date,
});

const listeAlertesSchema = z.object({ count: z.number(), items: z.array(z.unknown()) });

export const elementHistoriqueSchema = z.object({
  event_id: z.string().min(1),
  decision_id: z.string().min(1),
  created_at: date,
  context: z.object({ expected_items: z.array(z.string()).default([]) }).partial().optional(),
  observations: z
    .array(z.object({ label: z.string(), corrected: z.boolean().optional(), corrected_label: z.string().nullable().optional() }))
    .default([]),
  decision: z.enum(['no_alert', 'verification_recommended', 'insufficient_evidence']),
  status: z.enum(['evaluated', 'insufficient_data']),
  alert: z.boolean(),
  item: z.string().nullable().optional(),
  missing_objects: z.array(z.string()).default([]),
  message: z.string().nullable().optional(),
  justification: z.string().nullable().optional(),
  responses: z.array(z.object({ id: z.string(), canonical_action: z.string(), responded_at: date, remind_at: date.nullable().optional() })).default([]),
});

const listeHistoriqueSchema = z.object({ count: z.number(), items: z.array(z.unknown()) });

export const reglagesBackendSchema = z.object({
  collection_enabled: z.boolean(),
  collection_active: z.boolean(),
  consent_granted: z.boolean(),
  frequency: z.enum(['normal', 'reduced']),
  active_start: z.string(),
  active_end: z.string(),
  expected_items: z.array(z.string()),
});

const santeSchema = z.object({ status: z.string() });

export type AlerteBackend = z.infer<typeof alerteBackendSchema>;
export type ElementHistorique = z.infer<typeof elementHistoriqueSchema>;
export type ReglagesBackend = z.infer<typeof reglagesBackendSchema>;

/* --------------------------------------------------------------------------------------------------------------- */
/* Ce que le téléphone garde à côté du backend.                                                                   */
/* --------------------------------------------------------------------------------------------------------------- */

const complementSchema = z.object({
  /** Arrêt voulu par la personne ; null tant qu'elle n'a rien choisi sur ce téléphone. */
  collecte_active: z.boolean().nullable().default(null),
  pause_jusqua: z.string().nullable().default(null),
  jours: z.array(z.number().int().min(0).max(6)).default(TOUS_LES_JOURS),
  consentements: consentementsSchema.nullable().default(null),
  conservation: conservationSchema.nullable().default(null),
});

export type Complement = z.infer<typeof complementSchema>;

async function lireComplement(): Promise<Complement> {
  try {
    const brut = await AsyncStorage.getItem(CLE_COMPLEMENT);
    return complementSchema.parse(brut ? JSON.parse(brut) : {});
  } catch {
    return complementSchema.parse({});
  }
}

async function ecrireComplement(c: Complement): Promise<void> {
  await AsyncStorage.setItem(CLE_COMPLEMENT, JSON.stringify(c));
}

/* --------------------------------------------------------------------------------------------------------------- */
/* Traductions, exportées pour les tests.                                                                         */
/* --------------------------------------------------------------------------------------------------------------- */

function labels(valeurs: (string | null | undefined)[]): Label[] {
  const vus = new Set<Label>();
  for (const v of valeurs) {
    const r = labelSchema.safeParse(v);
    if (r.success) vus.add(r.data);
  }
  return [...vus];
}

/** Date ISO du backend (microsecondes, « Z ») vers ISO 8601 UTC en millisecondes. */
export function isoUtc(valeur: string): string {
  const t = new Date(valeur).getTime();
  return Number.isNaN(t) ? new Date(0).toISOString() : new Date(t).toISOString();
}

function heureLocale(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function jourLocal(iso: string | Date): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Action enregistrée par le backend vers l'action de l'application. */
export function actionDepuis(valeur: string | null | undefined): Action | null {
  if (valeur === 'remind_in_5_minutes' || valeur === 'remind_5min') return 'remind_5min';
  if (valeur === 'ignore') return 'ignore';
  if (valeur === 'confirm') return 'confirm';
  return null;
}

/** Action de l'application vers le contrat : « Je l'ai » part en `confirm`, accepté par le backend depuis le 16/12. */
export function actionVers(action: Action): Action {
  return action;
}

/** Une alerte du backend devient une décision du contrat 0.1.0 ; null si elle ne cite aucun objet suivi. */
export function decisionDepuisAlerte(a: AlerteBackend): Decision | null {
  const manquants = labels([a.item]);
  if (manquants.length === 0) return null;
  const r = decisionSchema.safeParse({
    schema_version: '0.1.0',
    id: a.decision_id,
    timestamp: isoUtc(a.created_at),
    type: 'decision.created',
    source: 'backend',
    event_id: a.event_id,
    context_id: a.event_id,
    observation_ids: [a.event_id],
    status: 'evaluated',
    alert: true,
    missing_objects: manquants,
    message: a.message || `Pensez à vérifier ${nomsObjets[manquants[0]].toLowerCase()}.`,
    justification: a.justification || a.message || 'Objet non reconnu au départ.',
  });
  return r.success ? r.data : null;
}

/** Une ligne d'historique du backend devient une décision (alerte ou non). */
export function decisionDepuisHistorique(e: ElementHistorique): Decision | null {
  const manquants = e.alert ? labels([...e.missing_objects, e.item]) : [];
  if (e.alert && manquants.length === 0) return null;
  const r = decisionSchema.safeParse({
    schema_version: '0.1.0',
    id: e.decision_id,
    timestamp: isoUtc(e.created_at),
    type: 'decision.created',
    source: 'backend',
    event_id: e.event_id,
    context_id: e.event_id,
    observation_ids: [e.event_id],
    status: e.alert ? 'evaluated' : e.status,
    alert: e.alert,
    missing_objects: manquants,
    message: e.message || (e.alert ? 'Pensez à vérifier avant de partir.' : 'Tous les objets suivis ont été vus.'),
    justification: e.justification || e.message || 'Décision du backend.',
  });
  return r.success ? r.data : null;
}

/** État de chaque objet suivi lors d'un départ. */
export function observationsDepuis(e: ElementHistorique, suivis: Label[]): { label: Label; etat: EtatObjet }[] {
  const vus = new Set(
    labels(e.observations.map((o) => (o.corrected ? o.corrected_label ?? null : o.label))),
  );
  const manquants = new Set(labels([...e.missing_objects, e.item]));
  return suivis.map((label) => ({
    label,
    // Seul un objet réellement vu compte comme vu ; cité par l'alerte, il reste « à vérifier ».
    etat: !vus.has(label) ? 'non_repere' : manquants.has(label) && e.alert ? 'a_verifier' : 'vu',
  }));
}

function etatDuDepart(e: ElementHistorique): EtatObjet | 'neutre' {
  if (e.decision === 'verification_recommended') return 'a_verifier';
  if (e.decision === 'no_alert') return 'vu';
  return 'neutre';
}

function titreDuDepart(e: ElementHistorique): string {
  const [objet] = labels([...e.missing_objects, e.item]);
  if (e.decision === 'verification_recommended' && objet) return `${nomsObjets[objet]} à vérifier`;
  if (e.decision === 'no_alert') return 'Départ, tous les objets vus';
  return 'Départ sans image exploitable';
}

/** Historique du backend vers l'historique de l'application, sur `nbJours` jours finissant aujourd'hui. */
export function historiqueDepuis(elements: ElementHistorique[], nbJours: number, maintenant = new Date()): Historique {
  const evenements: Historique['evenements'] = [];
  const parJour = new Map<string, { depart: string; etat: EtatObjet | null }>();
  const departs: { jour: number; minutes: number }[] = [];

  for (const e of elements) {
    const heure = isoUtc(e.created_at);
    const etat = etatDuDepart(e);
    evenements.push({ id: e.event_id, heure, titre: titreDuDepart(e), detail: e.justification ?? e.message ?? '', etat });
    for (const r of e.responses) {
      const action = actionDepuis(r.canonical_action);
      evenements.push({
        id: `${e.event_id}-${r.id}`,
        heure: isoUtc(r.responded_at),
        titre:
          action === 'remind_5min'
            ? 'Vous avez répondu : dans 5 min'
            : action === 'confirm'
              ? "Vous avez répondu : je l'ai"
              : "Vous avez choisi d'ignorer",
        detail: action === 'remind_5min' && r.remind_at ? `Rappel prévu à ${heureLocale(isoUtc(r.remind_at))}.` : '',
        etat: 'neutre',
      });
    }
    const jour = jourLocal(heure);
    const avant = parJour.get(jour);
    const etatJour = etat === 'neutre' ? null : etat;
    const premier = !avant || heureLocale(heure) < avant.depart;
    parJour.set(jour, {
      depart: premier ? heureLocale(heure) : avant!.depart,
      etat: avant?.etat === 'a_verifier' || etatJour === 'a_verifier' ? 'a_verifier' : etatJour ?? avant?.etat ?? null,
    });
    const d = new Date(heure);
    departs.push({ jour: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() });
  }

  const jours = Array.from({ length: nbJours }, (_, i) => {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - (nbJours - 1 - i));
    const cle = jourLocal(d);
    const j = parJour.get(cle);
    return { date: cle, depart: j?.depart ?? null, etat: j?.etat ?? null };
  });

  let habitude: Historique['habitude'] = null;
  if (departs.length >= 3) {
    const tries = departs.map((d) => d.minutes).sort((a, b) => a - b);
    const m = tries[Math.floor(tries.length / 2)];
    habitude = {
      heure: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`,
      jours: [...new Set(departs.map((d) => d.jour))].sort(),
    };
  }

  evenements.sort((a, b) => b.heure.localeCompare(a.heure));
  return { jours, habitude, evenements };
}

function consentementsPar(accord: boolean): Consentements {
  return { camera: accord, capteurs: accord, agenda: accord, habitudes: accord, horodatage: new Date().toISOString() };
}

/** Réglages du backend complétés par ce que garde le téléphone. */
export function reglagesDepuis(
  b: ReglagesBackend,
  c: Complement,
  locaux: { consentements: Consentements | null; conservation: Conservation },
  maintenant = Date.now(),
): Reglages {
  const enPause = enPauseA(c, maintenant);
  return {
    consentements: c.consentements ?? locaux.consentements ?? consentementsPar(b.consent_granted),
    conservation: c.conservation ?? locaux.conservation,
    objets: labels(b.expected_items),
    plage: { debut: b.active_start, fin: b.active_end, jours: c.jours },
    frequence: b.frequency === 'reduced' ? 'si_rendez_vous' : 'chaque_depart',
    collecte_active: c.collecte_active ?? (enPause ? true : b.collection_enabled),
    pause_jusqua: enPause ? c.pause_jusqua : null,
  };
}

function enPauseA(c: Complement, maintenant = Date.now()): boolean {
  return c.pause_jusqua !== null && new Date(c.pause_jusqua).getTime() > maintenant;
}

/** Interrupteur du backend : ouvert si la personne n'a pas arrêté la collecte et qu'aucune pause ne court. */
export function collecteOuverte(c: Complement, maintenant = Date.now()): boolean {
  return c.collecte_active !== false && !enPauseA(c, maintenant);
}

/** Modification partielle de l'application vers la requête PATCH du backend (hors collecte, vue à part). */
export function requeteReglages(p: Partial<Reglages>): Record<string, unknown> {
  const corps: Record<string, unknown> = {};
  if (p.objets !== undefined) corps.expected_items = p.objets;
  if (p.frequence !== undefined) corps.frequency = p.frequence === 'si_rendez_vous' ? 'reduced' : 'normal';
  if (p.plage !== undefined) {
    corps.active_start = p.plage.debut.padStart(5, '0');
    corps.active_end = p.plage.fin.padStart(5, '0');
  }
  if (p.consentements !== undefined) corps.consent_granted = p.consentements.camera || p.consentements.capteurs;
  return corps;
}

/* --------------------------------------------------------------------------------------------------------------- */
/* Client.                                                                                                        */
/* --------------------------------------------------------------------------------------------------------------- */

interface OptionsRequete {
  methode?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  corps?: unknown;
  delai?: number;
  hote?: string;
}

export function creerApiBackend(): ApiLifewise {
  async function requete(route: string, o: OptionsRequete = {}): Promise<unknown> {
    const choisi = o.hote ?? (await lireEtatLocal()).serveur;
    if (!choisi) throw new ErreurApi('injoignable', 'Aucun serveur mémorisé');
    const controleur = new AbortController();
    let delaiDepasse = false;
    const minuteur = setTimeout(() => {
      delaiDepasse = true;
      controleur.abort();
    }, o.delai ?? DELAIS.defaut);

    let reponse: Response;
    try {
      reponse = await fetch(`${choisi.replace(/\/+$/, '')}${PREFIXE}${route}`, {
        method: o.methode ?? 'GET',
        headers: o.corps === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: o.corps === undefined ? undefined : JSON.stringify(o.corps),
        signal: controleur.signal,
      });
    } catch {
      throw new ErreurApi(delaiDepasse ? 'delai' : 'injoignable');
    } finally {
      clearTimeout(minuteur);
    }
    if (reponse.status === 503) throw new ErreurApi('indisponible');
    if (reponse.status >= 500) throw new ErreurApi('injoignable', `Statut ${reponse.status}`);
    if (!reponse.ok) throw new ErreurApi('invalide', `Statut ${reponse.status}`);
    try {
      const texte = await reponse.text();
      return texte ? JSON.parse(texte) : null;
    } catch {
      throw new ErreurApi('invalide', 'Réponse illisible');
    }
  }

  function lire<S extends z.ZodType>(schema: S, brut: unknown): z.infer<S> {
    const r = schema.safeParse(brut);
    if (!r.success) throw new ErreurApi('invalide');
    return r.data;
  }

  function chacun<S extends z.ZodType>(schema: S, items: unknown[]): z.infer<S>[] {
    return items.flatMap((i) => {
      const r = schema.safeParse(i);
      return r.success ? [r.data] : [];
    });
  }

  async function alertesBackend(statut?: 'pending'): Promise<AlerteBackend[]> {
    const brut = lire(listeAlertesSchema, await requete(`/alerts?limit=200${statut ? `&status=${statut}` : ''}`));
    return chacun(alerteBackendSchema, brut.items);
  }

  async function historiqueBackend(): Promise<ElementHistorique[]> {
    const brut = lire(listeHistoriqueSchema, await requete('/history?limit=200'));
    return chacun(elementHistoriqueSchema, brut.items);
  }

  async function reglagesBackend(): Promise<ReglagesBackend> {
    return lire(reglagesBackendSchema, await requete('/settings'));
  }

  /** Une pause échue rouvre la collecte côté backend. */
  async function complementAJour(b: ReglagesBackend): Promise<Complement> {
    const c = await lireComplement();
    if (c.pause_jusqua !== null && new Date(c.pause_jusqua).getTime() <= Date.now()) {
      const suite = { ...c, pause_jusqua: null };
      await ecrireComplement(suite);
      const ouverte = collecteOuverte(suite);
      if (b.collection_enabled !== ouverte) await requete('/settings', { methode: 'PATCH', corps: { collection_enabled: ouverte } });
      return suite;
    }
    return c;
  }

  async function reglagesComplets(): Promise<Reglages> {
    const b = await reglagesBackend();
    const c = await complementAJour(b);
    const etat = await lireEtatLocal();
    return reglagesDepuis(b, c, { consentements: etat.consentements, conservation: await lireConservation() });
  }

  return {
    async sante(hote) {
      try {
        return lire(santeSchema, await requete('/health', { hote })).status === 'ok';
      } catch {
        return false;
      }
    },

    async relier(code, _role, hote) {
      if (!/^\d{6}$/.test(code)) throw new ErreurApi('code_refuse');
      lire(santeSchema, await requete('/health', { hote }));
      return { jeton: 'backend-sans-jeton', nomBoitier: 'Serveur LIFEWISE' };
    },

    async etat(): Promise<EtatServeur> {
      const [reglages, elements] = await Promise.all([reglagesComplets(), historiqueBackend()]);
      const aujourdhui = jourLocal(new Date());
      const duJour = elements.filter((e) => jourLocal(isoUtc(e.created_at)) === aujourdhui);
      const dernier = duJour.find((e) => e.alert) ?? duJour[0] ?? null;
      return {
        collecte: !reglages.collecte_active ? 'arretee' : reglages.pause_jusqua ? 'pause' : 'active',
        pause_jusqua: reglages.pause_jusqua,
        objets_suivis: reglages.objets,
        decision_du_jour: dernier ? decisionDepuisHistorique(dernier) : null,
        observations: dernier ? observationsDepuis(dernier, reglages.objets) : [],
        rendez_vous: null,
      };
    },

    async alertesEnAttente() {
      const alertes = await alertesBackend('pending');
      return alertes.map(decisionDepuisAlerte).filter((d): d is Decision => d !== null);
    },

    async alertes(jours) {
      const limite = Date.now() - jours * 24 * 3_600_000;
      const elements: AlertePassee[] = [];
      for (const a of await alertesBackend()) {
        if (new Date(isoUtc(a.created_at)).getTime() < limite) continue;
        const decision = decisionDepuisAlerte(a);
        if (!decision) continue;
        elements.push({
          decision,
          reponse: actionDepuis(a.last_action),
          repondue_a: a.responded_at ? isoUtc(a.responded_at) : null,
        });
      }
      return elements;
    },

    async repondre(m) {
      await requete('/responses', { methode: 'POST', corps: { ...m, action: actionVers(m.action) } });
    },

    async historique(jours) {
      return historiqueDepuis(await historiqueBackend(), jours);
    },

    reglages: reglagesComplets,

    async modifierReglages(p) {
      const c = await lireComplement();
      const suite: Complement = {
        collecte_active: p.collecte_active ?? c.collecte_active,
        pause_jusqua: p.pause_jusqua !== undefined ? p.pause_jusqua : c.pause_jusqua,
        jours: p.plage?.jours ?? c.jours,
        consentements: p.consentements ?? c.consentements,
        conservation: p.conservation ?? c.conservation,
      };
      const corps = requeteReglages(p);
      if (p.collecte_active !== undefined || p.pause_jusqua !== undefined) corps.collection_enabled = collecteOuverte(suite);
      if (Object.keys(corps).length > 0) await requete('/settings', { methode: 'PATCH', corps });
      await ecrireComplement(suite);
      return reglagesComplets();
    },

    async effacerHistorique() {
      await requete('/history', { methode: 'DELETE' });
    },

    /**
     * Le backend ne corrige qu'un objet que la vision a vu (404 sinon) : les corrections possibles sont appliquées,
     * et l'erreur ne remonte que si aucune ne passe.
     */
    async corriger(eventId, corrections) {
      let appliquees = 0;
      let derniere: unknown = null;
      for (const c of corrections) {
        try {
          await requete(`/history/${encodeURIComponent(eventId)}/corrections`, {
            methode: 'POST',
            corps: { label: c.label, state: c.present ? 'seen' : 'not_seen' },
          });
          appliquees += 1;
        } catch (e) {
          if (!(e instanceof ErreurApi && e.message === 'Statut 404')) throw e;
          derniere = e;
        }
      }
      if (appliquees === 0 && derniere) throw derniere;
    },

    async question() {
      throw new ErreurApi('indisponible', 'Pas encore de route de question sur le backend');
    },

    async envoyerImage() {
      throw new ErreurApi('indisponible', "Pas encore de route d'image sur le backend");
    },

    async analyser() {
      throw new ErreurApi('indisponible', 'Pas encore de route vision sur le backend');
    },
  };
}
