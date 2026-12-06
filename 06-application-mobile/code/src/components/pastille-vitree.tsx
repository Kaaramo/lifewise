/**
 * Pastille posée sur une image (SPEC §5.12, §6.15) : fond rgba(10,10,11,0.72) et flou de 12 sur iOS. Android garde
 * le seul voile, le flou natif y étant expérimental.
 */
import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { couleurs } from '@/theme';

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  hauteur?: number;
}

export function PastilleVitree({ children, style, hauteur = 32 }: Props) {
  return (
    <View style={[styles.pastille, { height: hauteur }, style]}>
      {Platform.OS === 'ios' ? <BlurView intensity={12} tint="dark" style={StyleSheet.absoluteFill} /> : null}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: couleurs.vitre }]} />
      <View style={styles.contenu}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  pastille: { borderRadius: 999, overflow: 'hidden', justifyContent: 'center', alignSelf: 'flex-start' },
  contenu: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
});
