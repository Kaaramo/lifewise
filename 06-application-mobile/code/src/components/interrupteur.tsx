/**
 * Interrupteur 52 × 32 px (SPEC §5.2, §6.9). Activé : rail clair, bouton sombre à droite. Désactivé : rail filet,
 * bouton gris à gauche. Glissement 180 ms ; retour haptique léger.
 */
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { couleurs } from '@/theme';

interface Props {
  valeur: boolean;
  onChange: (v: boolean) => void;
  libelle: string;
  desactive?: boolean;
}

const COURSE = 20;

export function Interrupteur({ valeur, onChange, libelle, desactive }: Props) {
  const reduit = useReducedMotion();
  const position = useSharedValue(valeur ? 1 : 0);

  useEffect(() => {
    position.value = withTiming(valeur ? 1 : 0, {
      duration: reduit ? 100 : 180,
      easing: Easing.inOut(Easing.ease),
    });
  }, [valeur, reduit, position]);

  const bouton = useAnimatedStyle(() => ({ transform: [{ translateX: position.value * COURSE }] }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={libelle}
      accessibilityState={{ checked: valeur, disabled: desactive }}
      disabled={desactive}
      hitSlop={6}
      onPress={() => {
        void Haptics.selectionAsync().catch(() => undefined);
        onChange(!valeur);
      }}
      style={[styles.rail, { backgroundColor: valeur ? couleurs.texte : couleurs.filet }, desactive && { opacity: 0.4 }]}
    >
      <Animated.View
        style={[
          styles.bouton,
          { backgroundColor: valeur ? couleurs.fond : couleurs.texteSecondaire },
          bouton,
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rail: { width: 52, height: 32, borderRadius: 16, padding: 4, justifyContent: 'center' },
  bouton: { width: 24, height: 24, borderRadius: 12 },
});
