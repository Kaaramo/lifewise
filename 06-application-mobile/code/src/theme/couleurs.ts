/**
 * Jetons de couleur de la charte LIFEWISE (SPEC §5.0). Aucune autre couleur n'est permise dans l'interface.
 */
export const couleurs = {
  fond: '#0A0A0B',
  surface: '#17181A',
  filet: '#2A2C30',
  texte: '#F4F4F2',
  texteSecondaire: '#8B8F96',
  inactif: '#5E6269',
  marque: '#FF7A1A',
  surMarque: '#0A0A0B',
  vu: '#2BD67B',
  aVerifier: '#FFC233',
  nonRepere: '#FF3B4E',
  voileVu: '#2BD67B24',
  voileAVerifier: '#FFC23329',
  voileNonRepere: '#FF3B4E2B',
  pisteAnneau: '#121315',
  /** Fond des pastilles posées sur une image (SPEC §5.12). */
  vitre: 'rgba(10,10,11,0.72)',
  /** Voile des feuilles et dialogues : fond à 60 % (SPEC §12). */
  voileFeuille: 'rgba(10,10,11,0.6)',
} as const;

export type JetonCouleur = keyof typeof couleurs;
