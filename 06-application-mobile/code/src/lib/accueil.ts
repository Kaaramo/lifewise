/** Contenu de l'accueil selon la situation (SPEC §5.4) et état de la pastille de collecte. Fonctions pures. */
import { enCapitales } from '../components/surtitre';
import { objetsAvecArticle, textes } from '../textes';
import { couleurs } from '../theme/couleurs';
import type { EtatConnexion } from './alertes/magasin';
import type { EtatObjet, EtatServeur, Label } from './contrat/schemas';
import { finLisible, heureLocale } from './heures';

export interface SituationAccueil {
  surtitre: string;
  titre: string;
  phrase: string;
  anneau: 'objets' | 'eteint' | 'aucun';
}

const t = textes.accueil;

/** État de chaque objet suivi au départ du jour ; sans observation, les objets cités par l'alerte sont non repérés. */
export function observationsDuJour(e: EtatServeur): { label: Label; etat: EtatObjet }[] {
  const d = e.decision_du_jour;
  return e.objets_suivis.map((label) => {
    const o = e.observations.find((x) => x.label === label);
    if (o) return o;
    return { label, etat: d?.missing_objects.includes(label) ? 'non_repere' : 'vu' };
  });
}

export function situationAccueil(e: EtatServeur, consentCamera: boolean): SituationAccueil {
  if (!consentCamera) {
    return { surtitre: enCapitales(t.collecte), titre: t.cameraCoupee, phrase: t.activerCamera, anneau: 'aucun' };
  }
  const d = e.decision_du_jour;
  if (!d) {
    return { surtitre: enCapitales(t.aujourdhui), titre: t.rienASignaler, phrase: t.aucunDepart, anneau: 'eteint' };
  }
  const surtitre = enCapitales(t.departDetecte(heureLocale(d.timestamp)));
  if (d.status === 'insufficient_data') {
    return { surtitre, titre: t.imageInexploitable, phrase: d.justification, anneau: 'eteint' };
  }
  const objets = observationsDuJour(e);
  const absents = objets.filter((o) => o.etat === 'non_repere');
  const douteux = objets.filter((o) => o.etat === 'a_verifier');
  if (absents.length === 0 && douteux.length === 0) {
    return { surtitre, titre: t.pretAPartir, phrase: t.tousVus, anneau: 'objets' };
  }
  let phrase: string;
  if (absents.length === 1) phrase = t.unObjetAbsent(objetsAvecArticle[absents[0].label]);
  else if (absents.length > 1) phrase = t.plusieursObjetsAbsents(absents.length);
  else phrase = t.hesite(objetsAvecArticle[douteux[0].label]);
  return { surtitre, titre: t.avantDePartir, phrase, anneau: 'objets' };
}

export interface EtatPastilleCollecte {
  couleur: string;
  texte: string;
  anime: boolean;
}

export function etatPastille(
  e: EtatServeur | null,
  connexion: EtatConnexion,
  maintenant: Date = new Date(),
): EtatPastilleCollecte | null {
  const c = textes.collecte;
  if (connexion === 'injoignable') return { couleur: couleurs.nonRepere, texte: c.injoignable, anime: false };
  if (!e) return null;
  if (e.collecte === 'arretee') return { couleur: couleurs.texteSecondaire, texte: c.arretee, anime: false };
  if (e.collecte === 'pause') {
    const fin = e.pause_jusqua ? finLisible(e.pause_jusqua, maintenant) : '';
    return { couleur: couleurs.aVerifier, texte: c.pause(fin), anime: false };
  }
  return { couleur: couleurs.vu, texte: c.active, anime: true };
}
