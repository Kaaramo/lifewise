/**
 * Point d'entrée du contenu : chaque fichier est validé par son schéma au chargement. Une donnée invalide arrête le
 * serveur de développement avec le fichier et le champ en cause (SPEC §7, US-T12).
 */
import { z } from 'zod';

import { ecrans as ecransBruts, parcours } from './application';
import { avancees as avanceesBruts, difficultes, livrables as livrablesBruts, prochainesEtapes } from './avancement';
import { maillons as maillonsBruts } from './chaine';
import { sousEquipes as equipesBrutes } from './equipes';
import { projet as projetBrut } from './projet';
import { data, decision as decisionBrute, iot, referenceVision, vision as visionBrute } from './resultats';
import {
  avanceeSchema,
  ecranSchema,
  livrableSchema,
  maillonSchema,
  modeleDecisionSchema,
  modeleVisionSchema,
  projetSchema,
  sousEquipeSchema,
  type Etat,
  type Maillon,
  type Membre,
  type SousEquipe,
  type Tache,
} from './schemas';

function valider<T>(fichier: string, schema: z.ZodType<T>, valeur: unknown): T {
  const r = schema.safeParse(valeur);
  if (!r.success) {
    const p = r.error.issues[0];
    throw new Error(`Contenu invalide dans src/contenu/${fichier} : ${p.path.join('.') || '(racine)'} : ${p.message}`);
  }
  return r.data;
}

export const projet = valider('projet.ts', projetSchema, projetBrut);
export const sousEquipes = valider('equipes.ts', z.array(sousEquipeSchema).length(6), equipesBrutes);
export const maillons = valider('chaine.ts', z.array(maillonSchema).length(7), maillonsBruts);
export const ecrans = valider('application.ts', z.array(ecranSchema).length(13), ecransBruts);
export const avancees = valider('avancement.ts', z.array(avanceeSchema), avanceesBruts);
export const livrables = valider('avancement.ts', z.array(livrableSchema), livrablesBruts);
export const vision = valider('resultats.ts', z.array(modeleVisionSchema), visionBrute);
export const decision = valider('resultats.ts', z.array(modeleDecisionSchema), decisionBrute);
export { data, difficultes, iot, parcours, prochainesEtapes, referenceVision };
export type * from './schemas';

/**
 * Groupes de suivi : une ligne par sous-équipe, sauf la sous-équipe 6, dont l'application mobile et la coordination
 * se comptent à part, sous le nom « Pilotage du projet » (demandes de Karamo du 16/12).
 */
export type Groupe = { cle: string; numero: number; nom: string; membres: Membre[]; taches: Tache[] };
export const groupes: Groupe[] = sousEquipes.flatMap((e) => {
  const coordination = e.taches.filter((t) => t.volet === 'coordination');
  const metier = e.taches.filter((t) => t.volet !== 'coordination');
  const principal = { cle: String(e.numero), numero: e.numero, nom: e.nomCourt, membres: e.membres, taches: metier };
  return coordination.length
    ? [principal, { cle: `${e.numero}-coordination`, numero: e.numero, nom: 'Pilotage du projet', membres: e.membres, taches: coordination }]
    : [principal];
});

const toutesLesTaches = new Map(sousEquipes.flatMap((e) => e.taches.map((t) => [t.numero, t] as const)));

const totalMembres = sousEquipes.reduce((n, e) => n + e.membres.length, 0);
if (totalMembres !== projet.chiffres.membres) {
  throw new Error(`Contenu invalide dans src/contenu/equipes.ts : ${totalMembres} membres au lieu de ${projet.chiffres.membres}.`);
}
for (const m of maillons) {
  for (const t of m.taches) {
    if (!toutesLesTaches.has(t)) {
      throw new Error(`Contenu invalide dans src/contenu/chaine.ts : le maillon ${m.numero} cite la tâche ${t}, absente des fiches.`);
    }
  }
}

export function compterTaches(taches: Tache[]): { faites: number; enCours: number; total: number } {
  return {
    faites: taches.filter((t) => t.etat === 'fait').length,
    enCours: taches.filter((t) => t.etat === 'en_cours').length,
    total: taches.length,
  };
}

export function tachesDuMaillon(m: Maillon): Tache[] {
  return m.taches.map((n) => toutesLesTaches.get(n)!);
}

/** Toutes faites : fait ; toutes à confirmer : à confirmer ; une faite ou en cours : en cours ; sinon à faire. */
export function etatMaillon(m: Maillon): Etat {
  const t = tachesDuMaillon(m);
  if (t.every((x) => x.etat === 'fait')) return 'fait';
  if (t.every((x) => x.etat === 'a_confirmer')) return 'a_confirmer';
  if (t.some((x) => x.etat === 'fait' || x.etat === 'en_cours')) return 'en_cours';
  return 'a_faire';
}

/** « 3 sur 7 », ou « À confirmer » quand toutes les tâches attendent leur point d'équipe. */
export function libelleEquipe(e: { taches: Tache[] }): string {
  const { faites, total } = compterTaches(e.taches);
  return e.taches.every((t) => t.etat === 'a_confirmer') ? 'En séance' : `${faites} sur ${total}`;
}

export const LIBELLES_ETAT: Record<Etat, string> = {
  fait: 'Fait',
  en_cours: 'En cours',
  a_faire: 'À faire',
  a_confirmer: 'Présenté en séance',
};
