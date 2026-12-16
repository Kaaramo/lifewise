/** Bloc de chargement pulsé (SPEC §6.17, §12) : opacité 0,5 ↔ 1 sur 1,2 s ; fixe si les animations sont réduites. */
import { useEffect } from 'react';
import type { DimensionValue, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { couleurs } from '@/theme';

interface Props {
  largeur: DimensionValue;
  hauteur: DimensionValue;
  rayon?: number;
  style?: StyleProp<ViewStyle>;
}

export function Squelette({ largeur, hauteur, rayon = 8, style }: Props) {
  const reduit = useReducedMotion();
  const opacite = useSharedValue(1);

  useEffect(() => {
    if (reduit) {
      opacite.value = 0.75;
      return;
    }
    opacite.value = withRepeat(withTiming(0.5, { duration: 600, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(opacite);
  }, [reduit, opacite]);

  const anime = useAnimatedStyle(() => ({ opacity: opacite.value }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width: largeur, height: hauteur, borderRadius: rayon, backgroundColor: couleurs.surface }, anime, style]}
    />
  );
}
