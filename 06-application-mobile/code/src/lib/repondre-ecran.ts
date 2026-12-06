/** Réponse donnée depuis l'application : envoi (ou mise en file) et toast de confirmation (SPEC §5.7). */
import { afficherToast } from '../components/toast';
import { textes } from '../textes';
import { retirerDecision } from './alertes/magasin';
import type { Action, Decision } from './contrat/schemas';
import { heurePlusMinutes } from './heures';
import { repondre } from './reponses';

export async function repondreDepuisEcran(d: Decision, action: Action): Promise<'envoyee' | 'en_file'> {
  const resultat = await repondre(d, action);
  retirerDecision(d.id);
  if (resultat === 'en_file') {
    afficherToast(textes.commun.pasDeReseau);
    return resultat;
  }
  const t = textes.detail;
  if (action === 'remind_5min') afficherToast(t.toastRappel(heurePlusMinutes(new Date(), 5)));
  else if (action === 'confirm') afficherToast(t.toastConfirm);
  else afficherToast(t.toastIgnore);
  return resultat;
}
