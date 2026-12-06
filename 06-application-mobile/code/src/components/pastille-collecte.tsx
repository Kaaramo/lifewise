/**
 * Indicateur de fonctionnement demandé par le sujet (SPEC §5.4, §6.12) : 36 px, fond surface, point d'état et texte.
 * Mène à l'écran de pause.
 */
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { EtatPastilleCollecte } from '@/lib/accueil';
import { couleurs, polices } from '@/theme';

import { PointPulse } from './point-pulse';
import { Squelette } from './squelette';

export function PastilleCollecte({ etat }: { etat: EtatPastilleCollecte | null }) {
  if (!etat) return <Squelette largeur={200} hauteur={36} rayon={18} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etat.texte}
      onPress={() => router.push('/reglages/pause')}
      style={({ pressed }) => [styles.pastille, pressed && { opacity: 0.85 }]}
    >
      <PointPulse couleur={etat.couleur} anime={etat.anime} />
      <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.texte}>
        {etat.texte}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pastille: {
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    backgroundColor: couleurs.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  texte: { fontFamily: polices.figtreeDemiGras, fontSize: 14, color: couleurs.texte, flexShrink: 1 },
});
