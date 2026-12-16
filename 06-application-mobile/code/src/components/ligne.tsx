/** Ligne de liste (SPEC §6.8) : 50 px au moins, filet bas 1 px, contenu gauche et droit, appui facultatif. */
import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { couleurs } from '@/theme';

interface Props {
  gauche: ReactNode;
  droite?: ReactNode;
  onPress?: () => void;
  hauteur?: number;
  chevron?: boolean;
  sansFilet?: boolean;
  libelleAccessible?: string;
  style?: StyleProp<ViewStyle>;
}

export function Ligne({ gauche, droite, onPress, hauteur = 50, chevron, sansFilet, libelleAccessible, style }: Props) {
  const corps = (
    <>
      <View style={styles.gauche}>{gauche}</View>
      {droite ? <View style={styles.droite}>{droite}</View> : null}
      {chevron ? <ChevronRight size={20} color={couleurs.texteSecondaire} strokeWidth={1.75} /> : null}
    </>
  );
  const base = [styles.ligne, { minHeight: hauteur }, !sansFilet && styles.filet, style];
  if (!onPress) return <View style={base}>{corps}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={libelleAccessible}
      onPress={onPress}
      style={({ pressed }) => [base, pressed && { opacity: 0.85 }]}
    >
      {corps}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  filet: { borderBottomWidth: 1, borderBottomColor: couleurs.filet },
  gauche: { flex: 1, minWidth: 0 },
  droite: { flexShrink: 0 },
});
