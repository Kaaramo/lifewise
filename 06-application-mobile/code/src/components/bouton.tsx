/**
 * Bouton en pilule (SPEC §5.0, §6.4). Genres principal (orange, un seul par écran), secondaire (filet) et texte.
 * Appui : opacité 0,85 et échelle 0,98 ; désactivé : opacité 0,4 ; chargement : indicateur à la place du libellé.
 */
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { couleurs, polices } from '@/theme';

export type GenreBouton = 'principal' | 'secondaire' | 'texte';

interface Props {
  libelle: string;
  onPress?: () => void;
  genre?: GenreBouton;
  chargement?: boolean;
  desactive?: boolean;
  /** Bouton compact de 40 px (carte d'alerte, SPEC §5.6). */
  compact?: boolean;
  /** Couleur du texte pour un bouton texte destructeur (« Effacer »). */
  couleurTexte?: string;
  /** Libellé lu par le lecteur d'écran s'il diffère du texte affiché. */
  libelleAccessible?: string;
  style?: StyleProp<ViewStyle>;
}

const fonds: Record<GenreBouton, string> = {
  principal: couleurs.marque,
  secondaire: 'transparent',
  texte: 'transparent',
};

const textes: Record<GenreBouton, string> = {
  principal: couleurs.surMarque,
  secondaire: couleurs.texte,
  texte: couleurs.texte,
};

export function Bouton({
  libelle,
  onPress,
  genre = 'principal',
  chargement = false,
  desactive = false,
  compact = false,
  couleurTexte,
  libelleAccessible,
  style,
}: Props) {
  const inactif = desactive || chargement;
  const couleur = couleurTexte ?? textes[genre];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={libelleAccessible ?? libelle}
      accessibilityState={{ disabled: inactif, busy: chargement }}
      disabled={inactif}
      onPress={inactif ? undefined : onPress}
      hitSlop={compact ? 2 : 0}
      style={({ pressed }) => [
        styles.base,
        { height: compact ? 40 : 52, paddingHorizontal: compact ? 6 : 16, backgroundColor: fonds[genre] },
        genre === 'secondaire' && styles.filet,
        desactive && !chargement && styles.desactive,
        pressed && !inactif && styles.appui,
        style,
      ]}
    >
      {chargement ? (
        <ActivityIndicator size={18} color={couleur} />
      ) : (
        <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[styles.libelle, { color: couleur }]}>
          {libelle}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    minWidth: 44,
  },
  filet: { borderWidth: 1, borderColor: couleurs.filet },
  desactive: { opacity: 0.4 },
  appui: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  libelle: { fontFamily: polices.figtreeDemiGras, fontSize: 15 },
});
