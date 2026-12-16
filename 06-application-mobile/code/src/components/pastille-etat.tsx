/**
 * Pastille d'état (SPEC §5.0, §6.5) : 28 px, voile de l'état, point 8 px, mot en surtitre. Le mot est toujours écrit :
 * la couleur seule ne porte jamais l'information.
 */
import { StyleSheet, Text, View } from 'react-native';

import type { EtatObjet } from '@/lib/contrat/schemas';
import { etats } from '@/textes';
import { couleurs, polices, typo } from '@/theme';

export type EtatPastille = EtatObjet | 'neutre';

export const couleurEtat: Record<EtatPastille, string> = {
  vu: couleurs.vu,
  a_verifier: couleurs.aVerifier,
  non_repere: couleurs.nonRepere,
  neutre: couleurs.texteSecondaire,
};

export const voileEtat: Record<EtatPastille, string> = {
  vu: couleurs.voileVu,
  a_verifier: couleurs.voileAVerifier,
  non_repere: couleurs.voileNonRepere,
  neutre: couleurs.surface,
};

interface Props {
  etat: EtatPastille;
  mot?: string;
}

export function PastilleEtat({ etat, mot }: Props) {
  const texte = mot ?? etats[etat];
  return (
    <View accessible accessibilityLabel={texte} style={[styles.pastille, { backgroundColor: voileEtat[etat] }]}>
      <View style={[styles.point, { backgroundColor: couleurEtat[etat] }]} />
      <Text style={[typo.surtitre, styles.mot]} maxFontSizeMultiplier={1.3}>
        {texte}
      </Text>
    </View>
  );
}

/** Point d'état seul (listes) ; toujours accompagné d'un texte ailleurs dans la ligne. */
export function PointEtat({ etat, taille = 8 }: { etat: EtatPastille; taille?: number }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{ width: taille, height: taille, borderRadius: taille / 2, backgroundColor: couleurEtat[etat] }}
    />
  );
}

/** Mini-pastille d'un objet (frise du détail, SPEC §5.7) : nom de l'objet à sa couleur d'état. */
export function PastilleObjet({ etat, nom }: { etat: EtatPastille; nom: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${nom} : ${etats[etat]}`}
      style={[styles.mini, { backgroundColor: voileEtat[etat] }]}
    >
      <View style={[styles.point, { backgroundColor: couleurEtat[etat] }]} />
      <Text style={styles.nom}>{nom}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mini: { height: 28, paddingHorizontal: 10, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 6 },
  nom: { fontFamily: polices.figtreeDemiGras, fontSize: 13, color: couleurs.texte },
  pastille: {
    height: 28,
    paddingHorizontal: 12,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
  },
  point: { width: 8, height: 8, borderRadius: 4 },
  mot: { color: couleurs.texte },
});
