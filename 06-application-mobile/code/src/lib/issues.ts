/** Issues des alertes et libellés de la liste (SPEC §5.6, §5.7). Fonctions pures. */
import { enCapitales } from '../components/surtitre';
import { objetsAvecArticle, textes } from '../textes';
import { etatMoinsSur } from './anneau';
import type { Action, AlertePassee, Decision, EtatObjet, Label } from './contrat/schemas';
import { heurePlusMinutes, memeJour } from './heures';

export const DELAI_SANS_REPONSE = 30 * 60_000;

export interface Issue {
  courte: string;
  phrase: string;
}

export function issueDeReponse(reponse: Action, reponduA: string | null): Issue {
  const t = textes.alertes;
  if (reponse === 'confirm') return { courte: t.issueConfirm, phrase: t.issueConfirmPhrase };
  if (reponse === 'ignore') return { courte: t.issueIgnore, phrase: t.issueIgnorePhrase };
  return { courte: t.issueRappel, phrase: t.issueRappelPhrase(reponduA ? heurePlusMinutes(reponduA, 5) : '') };
}

/** Issue d'une alerte passée ; vide tant qu'elle attend une réponse depuis moins de 30 minutes. */
export function issue(a: AlertePassee, maintenant: Date): Issue {
  if (a.reponse) return issueDeReponse(a.reponse, a.repondue_a);
  const age = maintenant.getTime() - new Date(a.decision.timestamp).getTime();
  if (age >= DELAI_SANS_REPONSE) {
    return { courte: textes.alertes.issueSansReponse, phrase: textes.alertes.issueSansReponsePhrase };
  }
  return { courte: '', phrase: '' };
}

export function surtitreAlertes(n: number): string {
  return enCapitales(textes.alertes.enAttente(n));
}

/** « Aujourd'hui », « Jeudi » dans la semaine, « Lundi 30 » au-delà. */
export function jourAlerte(iso: string, maintenant: Date): string {
  const d = new Date(iso);
  if (memeJour(d, maintenant)) return textes.accueil.aujourdhui;
  const debutJour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  const ecart = Math.ceil((debutJour.getTime() - d.getTime()) / 86_400_000);
  const nom = textes.jours.noms[d.getDay()];
  return ecart <= 6 ? nom : `${nom} ${d.getDate()}`;
}

/** État affiché d'une alerte : l'objet le moins sûr de ses observations, sinon « non repéré ». */
export function etatAlerte(a: Pick<AlertePassee, 'observations' | 'decision'>): EtatObjet {
  const suivis = a.observations?.filter((o) => a.decision.missing_objects.includes(o.label)) ?? [];
  return etatMoinsSur(suivis) ?? 'non_repere';
}

/** Phrase du détail : « La caméra ne l'a pas vu… », accordée à l'objet ou aux objets. */
export function texteDetail(d: Decision): string {
  const t = textes.detail;
  if (d.missing_objects.length > 1) return t.texteUnPluriel;
  return d.missing_objects[0] === 'keys' ? t.texteUnFeminin : t.texteUn;
}

export function phraseRendezVous(manquants: Label[]): string {
  const premier = manquants[0] ?? 'wallet';
  const pluriel = manquants.length > 1 || premier === 'keys';
  const sujet = manquants.length > 1 ? manquants.map((l) => objetsAvecArticle[l]).join(' et ') : objetsAvecArticle[premier];
  return textes.detail.rendezVousUtile(sujet, pluriel);
}
