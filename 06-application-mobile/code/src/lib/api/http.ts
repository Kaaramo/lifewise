/**
 * Client HTTP du serveur local (SPEC §10). Chaque réponse est validée par Zod avant usage ; un délai dépassé, un
 * réseau coupé ou une réponse hors schéma deviennent une ErreurApi typée. Le jeton n'apparaît jamais dans un journal.
 */
import type { z } from 'zod';

import {
  alertePasseeSchema,
  analyseVisionSchema,
  codeLiaisonSchema,
  decisionSchema,
  etatServeurSchema,
  evenementCollecteSchema,
  historiqueSchema,
  reglagesSchema,
  reponseImageSchema,
  reponseLiaisonSchema,
  reponseQuestionSchema,
  type Decision,
  type ElementAlertes,
} from '../contrat/schemas';
import { lireEtatLocal, oublierLiaison } from '../stockage';
import { signalerLiaisonPerdue } from './evenements';
import { DELAIS, ErreurApi, type ApiLifewise } from './types';

const PREFIXE = '/api/v1';

function journaliser(message: string, detail?: unknown): void {
  if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn(`[api] ${message}`, detail ?? '');
}

function valider<S extends z.ZodType>(schema: S, donnees: unknown, route: string): z.infer<S> {
  const r = schema.safeParse(donnees);
  if (!r.success) {
    journaliser(`réponse hors schéma sur ${route}`, r.error.issues);
    throw new ErreurApi('invalide');
  }
  return r.data;
}

/** Valide chaque élément d'une liste et ignore ceux qui ne passent pas, sans faire échouer la liste. */
function filtrer<S extends z.ZodType>(schema: S, donnees: unknown, route: string): z.infer<S>[] {
  if (!Array.isArray(donnees)) {
    journaliser(`liste attendue sur ${route}`);
    throw new ErreurApi('invalide');
  }
  const valides: z.infer<S>[] = [];
  for (const element of donnees) {
    const r = schema.safeParse(element);
    if (r.success) valides.push(r.data);
    else journaliser(`élément ignoré sur ${route}`, r.error.issues);
  }
  return valides;
}

interface OptionsRequete {
  methode?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  corps?: unknown;
  formulaire?: FormData;
  delai?: number;
  authentifie?: boolean;
  hote?: string;
  /** Code renvoyé sur un 401 (par défaut : non_autorise, liaison oubliée). */
  sur401?: 'non_autorise' | 'code_refuse';
}

/** Fichier attendu par le FormData de React Native. */
interface FichierFormulaire {
  uri: string;
  name: string;
  type: string;
}

function fichier(uri: string, nom: string, type = 'image/jpeg'): Blob {
  const f: FichierFormulaire = { uri, name: nom, type };
  return f as unknown as Blob;
}

export function creerApiHttp(): ApiLifewise {
  async function hoteCourant(hote?: string): Promise<{ hote: string; jeton: string | null }> {
    const etat = await lireEtatLocal();
    const choisi = hote ?? etat.serveur;
    if (!choisi) throw new ErreurApi('injoignable', 'Aucun serveur mémorisé');
    return { hote: choisi.replace(/\/+$/, ''), jeton: etat.jeton };
  }

  async function requete(route: string, o: OptionsRequete = {}): Promise<unknown> {
    const { hote, jeton } = await hoteCourant(o.hote);
    const controleur = new AbortController();
    let delaiDepasse = false;
    const minuteur = setTimeout(() => {
      delaiDepasse = true;
      controleur.abort();
    }, o.delai ?? DELAIS.defaut);

    const entetes: Record<string, string> = { Accept: 'application/json' };
    if (o.authentifie !== false && jeton) entetes.Authorization = `Bearer ${jeton}`;
    let corps: string | FormData | undefined;
    if (o.formulaire) corps = o.formulaire;
    else if (o.corps !== undefined) {
      entetes['Content-Type'] = 'application/json';
      corps = JSON.stringify(o.corps);
    }

    let reponse: Response;
    try {
      reponse = await fetch(`${hote}${PREFIXE}${route}`, {
        method: o.methode ?? 'GET',
        headers: entetes,
        body: corps,
        signal: controleur.signal,
      });
    } catch {
      throw new ErreurApi(delaiDepasse ? 'delai' : 'injoignable');
    } finally {
      clearTimeout(minuteur);
    }

    if (reponse.status === 401) {
      if (o.sur401 === 'code_refuse') throw new ErreurApi('code_refuse');
      await oublierLiaison();
      signalerLiaisonPerdue();
      throw new ErreurApi('non_autorise');
    }
    if (reponse.status === 503) throw new ErreurApi('indisponible');
    if (reponse.status >= 500) throw new ErreurApi('injoignable', `Statut ${reponse.status}`);
    if (!reponse.ok) throw new ErreurApi('invalide', `Statut ${reponse.status}`);
    if (reponse.status === 204) return null;

    try {
      const texte = await reponse.text();
      return texte ? JSON.parse(texte) : null;
    } catch {
      throw new ErreurApi('invalide', 'Réponse illisible');
    }
  }

  return {
    async sante(hote) {
      try {
        await requete('/sante', { hote, authentifie: false });
        return true;
      } catch {
        return false;
      }
    },

    async relier(code, role, hote) {
      if (!codeLiaisonSchema.safeParse({ code }).success) throw new ErreurApi('code_refuse');
      const brut = await requete('/liaison', {
        methode: 'POST',
        corps: { code, role },
        hote,
        authentifie: false,
        sur401: 'code_refuse',
      });
      const r = valider(reponseLiaisonSchema, brut, '/liaison');
      return { jeton: r.jeton, nomBoitier: r.nom_boitier };
    },

    async etat() {
      return valider(etatServeurSchema, await requete('/etat'), '/etat');
    },

    async alertesEnAttente(): Promise<Decision[]> {
      const liste = filtrer(decisionSchema, await requete('/alerts?statut=en_attente'), '/alerts');
      return liste.filter((d) => d.alert);
    },

    async alertes(jours): Promise<ElementAlertes[]> {
      const brut = await requete(`/alerts?jours=${jours}`);
      if (!Array.isArray(brut)) throw new ErreurApi('invalide');
      const elements: ElementAlertes[] = [];
      for (const e of brut) {
        const a = alertePasseeSchema.safeParse(e);
        if (a.success) {
          elements.push(a.data);
          continue;
        }
        const c = evenementCollecteSchema.safeParse(e);
        if (c.success) elements.push(c.data);
        else journaliser('élément ignoré sur /alerts', a.error.issues);
      }
      return elements;
    },

    async repondre(m) {
      await requete(`/alerts/${encodeURIComponent(m.decision_id)}/responses`, { methode: 'POST', corps: m });
    },

    async historique(jours) {
      return valider(historiqueSchema, await requete(`/history?jours=${jours}`), '/history');
    },

    async reglages() {
      return valider(reglagesSchema, await requete('/settings'), '/settings');
    },

    async modifierReglages(p) {
      return valider(reglagesSchema, await requete('/settings', { methode: 'PATCH', corps: p }), '/settings');
    },

    async effacerHistorique() {
      await requete('/history', { methode: 'DELETE' });
    },

    async corriger(observationId, corrections) {
      await requete(`/observations/${encodeURIComponent(observationId)}/corrections`, {
        methode: 'POST',
        corps: { corrections },
      });
    },

    async question(q) {
      const brut = await requete('/questions', { methode: 'POST', corps: { question: q }, delai: DELAIS.question });
      return valider(reponseQuestionSchema, brut, '/questions');
    },

    async envoyerImage(uri, m) {
      const formulaire = new FormData();
      formulaire.append('image', fichier(uri, `${m.image_id}.jpg`, m.content_type));
      formulaire.append('message', JSON.stringify(m));
      const brut = await requete('/images', { methode: 'POST', formulaire, delai: DELAIS.image });
      const r = valider(reponseImageSchema, brut ?? {}, '/images');
      return { personne: r.personne, porteOuverte: r.porte_ouverte, cadrePersonne: r.cadre_personne };
    },

    async analyser(uri, modele) {
      const formulaire = new FormData();
      formulaire.append('image', fichier(uri, 'vision.jpg'));
      formulaire.append('modele', modele);
      const delai = modele === 'yolo-world' ? DELAIS.direct : DELAIS.photo;
      const brut = await requete('/vision/analyser', { methode: 'POST', formulaire, delai });
      return valider(analyseVisionSchema, brut, '/vision/analyser');
    },
  };
}
