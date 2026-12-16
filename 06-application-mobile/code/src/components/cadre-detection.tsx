/**
 * Cadre de détection sur le viseur (SPEC §5.12, §6.14) : bord 2 px vert, rayon 8, étiquette pleine de 22 px avec le
 * nom et le score. Position et taille interpolées en 150 ms entre deux images du direct (SPEC §12).
 */
import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import type { Rect } from '@/lib/vision/geometrie';
import { couleurs, polices } from '@/theme';

interface Props {
  rect: Rect;
  nom: string;
  score: string;
  dessous: boolean;
  couleur?: string;
  libelleAccessible?: string;
}

export function CadreDetection({ rect, nom, score, dessous, couleur = couleurs.vu, libelleAccessible }: Props) {
  const reduit = useReducedMotion();
  const g = useSharedValue(rect.gauche);
  const h = useSharedValue(rect.haut);
  const l = useSharedValue(rect.largeur);
  const t = useSharedValue(rect.hauteur);

  useEffect(() => {
    const d = { duration: reduit ? 0 : 150 };
    g.value = withTiming(rect.gauche, d);
    h.value = withTiming(rect.haut, d);
    l.value = withTiming(rect.largeur, d);
    t.value = withTiming(rect.hauteur, d);
  }, [rect, reduit, g, h, l, t]);

  const style = useAnimatedStyle(() => ({ left: g.value, top: h.value, width: l.value, height: t.value }));

  return (
    <Animated.View
      accessible
      accessibilityLabel={libelleAccessible ?? `${nom} ${score}`}
      pointerEvents="none"
      style={[styles.cadre, { borderColor: couleur }, style]}
    >
      <Animated.View style={[styles.etiquette, { backgroundColor: couleur }, dessous ? styles.dessous : styles.dessus]}>
        <Text style={styles.nom}>{nom}</Text>
        <Text style={styles.score}>{score}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cadre: { position: 'absolute', borderWidth: 2, borderRadius: 8 },
  etiquette: {
    position: 'absolute',
    left: -2,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dessus: { bottom: '100%', marginBottom: 4 },
  dessous: { top: '100%', marginTop: 4 },
  nom: { fontFamily: polices.figtreeGras, fontSize: 12, color: couleurs.fond },
  score: { fontFamily: polices.barlowDemiGras, fontSize: 12, color: couleurs.fond, fontVariant: ['tabular-nums'] },
});
