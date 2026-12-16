import type { TextStyle } from 'react-native';

import { couleurs } from './couleurs';

/** Noms des polices tels que les exportent les paquets @expo-google-fonts. */
export const polices = {
  figtreeLeger: 'Figtree_300Light',
  figtree: 'Figtree_400Regular',
  figtreeDemiGras: 'Figtree_600SemiBold',
  figtreeGras: 'Figtree_700Bold',
  barlowMoyen: 'Barlow_500Medium',
  barlowDemiGras: 'Barlow_600SemiBold',
  barlowCondense: 'BarlowCondensed_700Bold',
} as const;

const chiffres: TextStyle['fontVariant'] = ['tabular-nums'];

/**
 * Styles de texte de la charte (SPEC §5.0). Aucun texte sous 13 px, sauf le surtitre et le libellé d'onglet (12 px).
 */
export const typo = {
  grandChiffre: {
    fontFamily: polices.barlowDemiGras,
    fontSize: 64,
    lineHeight: 70,
    letterSpacing: -1,
    fontVariant: chiffres,
    color: couleurs.texte,
  },
  heure: {
    fontFamily: polices.barlowMoyen,
    fontSize: 28,
    lineHeight: 32,
    fontVariant: chiffres,
    color: couleurs.texte,
  },
  titreEcran: {
    fontFamily: polices.figtreeLeger,
    fontSize: 32,
    lineHeight: 34,
    letterSpacing: -1.3,
    color: couleurs.texte,
  },
  titreAlerte: {
    fontFamily: polices.figtreeGras,
    fontSize: 17,
    lineHeight: 22,
    color: couleurs.texte,
  },
  titreLigne: {
    fontFamily: polices.figtreeDemiGras,
    fontSize: 17,
    lineHeight: 22,
    color: couleurs.texte,
  },
  texte: {
    fontFamily: polices.figtree,
    fontSize: 15,
    lineHeight: 22,
    color: couleurs.texte,
  },
  texteSecondaire: {
    fontFamily: polices.figtree,
    fontSize: 13,
    lineHeight: 18,
    color: couleurs.texteSecondaire,
  },
  surtitre: {
    fontFamily: polices.barlowCondense,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 1.7,
    textTransform: 'uppercase',
    color: couleurs.texteSecondaire,
  },
  onglet: {
    fontFamily: polices.figtreeDemiGras,
    fontSize: 12,
    lineHeight: 15,
    color: couleurs.texteSecondaire,
  },
} satisfies Record<string, TextStyle>;

export type StyleTypo = keyof typeof typo;
