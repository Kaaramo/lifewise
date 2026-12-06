/** Listes de choix partagées par plusieurs écrans, avec leurs libellés. */
import { textes } from '../textes';
import type { Conservation, Frequence } from './contrat/schemas';

export const CONSERVATIONS: { cle: Conservation; libelle: string }[] = [
  { cle: 'jamais', libelle: textes.conservation.jamais },
  { cle: '24h', libelle: textes.conservation['24h'] },
  { cle: '7j', libelle: textes.conservation['7j'] },
];

export const FREQUENCES: { cle: Frequence; libelle: string }[] = [
  { cle: 'chaque_depart', libelle: textes.reglages.frequenceChaqueCourt },
  { cle: 'si_rendez_vous', libelle: textes.reglages.frequenceRdv },
];
