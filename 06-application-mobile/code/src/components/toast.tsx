/**
 * Toast (SPEC §5.7, §6.16) : surface, rayon 12 px, texte 15 px, en haut sous la zone sûre ; entrée 200 ms,
 * disparition après 2,5 s. `afficherToast` peut être appelé de n'importe où ; `<ToastHote />` vit dans la racine.
 */
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInUp, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { couleurs, espaces, typo } from '@/theme';

type Auditeur = (texte: string | null) => void;
const auditeurs = new Set<Auditeur>();
let minuteur: ReturnType<typeof setTimeout> | null = null;

export const DUREE_TOAST = 2500;

export function afficherToast(texte: string): void {
  if (minuteur) clearTimeout(minuteur);
  auditeurs.forEach((a) => a(texte));
  minuteur = setTimeout(() => {
    auditeurs.forEach((a) => a(null));
    minuteur = null;
  }, DUREE_TOAST);
}

export function ToastHote() {
  const [texte, setTexte] = useState<string | null>(null);
  const [cle, setCle] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const a: Auditeur = (t) => {
      setTexte(t);
      if (t) setCle((c) => c + 1);
    };
    auditeurs.add(a);
    return () => {
      auditeurs.delete(a);
    };
  }, []);

  if (!texte) return null;
  return (
    <Animated.View
      key={cle}
      entering={FadeInUp.duration(200)}
      exiting={FadeOut.duration(150)}
      pointerEvents="none"
      style={[styles.toast, { top: insets.top + 12 }]}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <Text style={typo.texte}>{texte}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: espaces.marge,
    right: espaces.marge,
    alignSelf: 'center',
    maxWidth: espaces.largeurMax - 2 * espaces.marge,
    backgroundColor: couleurs.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    zIndex: 100,
    elevation: 8,
  },
});
