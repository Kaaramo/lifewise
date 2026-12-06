/**
 * Point « caméra active » (SPEC §12) : halo vert de 0 à 7 px, opacité 0,55 → 0, 2 s, en boucle. Fixe si l'état
 * n'est pas animé ou si « Réduire les animations » est actif.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface Props {
  couleur: string;
  anime?: boolean;
  taille?: number;
}

export function PointPulse({ couleur, anime = false, taille = 8 }: Props) {
  const reduit = useReducedMotion();
  const progres = useSharedValue(0);
  const boucle = anime && !reduit;

  useEffect(() => {
    if (!boucle) {
      cancelAnimation(progres);
      progres.value = 0;
      return;
    }
    progres.value = withRepeat(withTiming(1, { duration: 2000, easing: Easing.out(Easing.ease) }), -1, false);
    return () => cancelAnimation(progres);
  }, [boucle, progres]);

  const halo = useAnimatedStyle(() => ({
    opacity: boucle ? 0.55 * (1 - progres.value) : 0,
    transform: [{ scale: 1 + (progres.value * 14) / taille }],
  }));

  return (
    <View style={{ width: taille, height: taille }} accessibilityElementsHidden importantForAccessibility="no">
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: taille / 2, backgroundColor: couleur }, halo]} />
      <View style={[StyleSheet.absoluteFill, { borderRadius: taille / 2, backgroundColor: couleur }]} />
    </View>
  );
}
