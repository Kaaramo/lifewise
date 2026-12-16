/**
 * Feuille et dialogue (SPEC §12) : montée depuis le bas en 250 ms sur un voile du fond à 60 %. La feuille porte un
 * contenu libre ; le dialogue, un titre, un texte et deux choix (dont un éventuellement destructeur).
 */
import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, SlideInDown, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { textes } from '@/textes';
import { couleurs, espaces, typo } from '@/theme';

import { Bouton } from './bouton';

interface PropsFeuille {
  visible: boolean;
  onFermer: () => void;
  titre?: string;
  children: ReactNode;
}

export function Feuille({ visible, onFermer, titre, children }: PropsFeuille) {
  const insets = useSafeAreaInsets();
  const reduit = useReducedMotion();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onFermer} statusBarTranslucent>
      <View style={styles.voile}>
        <Pressable accessibilityLabel={textes.commun.annuler} style={StyleSheet.absoluteFill} onPress={onFermer} />
        <Animated.View
          entering={reduit ? FadeIn.duration(100) : SlideInDown.duration(250)}
          accessibilityViewIsModal
          style={[styles.feuille, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]}
        >
          <View style={styles.poignee} />
          {titre ? <Text style={[typo.titreAlerte, styles.titre]}>{titre}</Text> : null}
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

interface PropsDialogue {
  visible: boolean;
  titre: string;
  texte: string;
  confirmer: string;
  onConfirmer: () => void;
  onAnnuler: () => void;
  destructeur?: boolean;
  chargement?: boolean;
}

export function Dialogue({ visible, titre, texte, confirmer, onConfirmer, onAnnuler, destructeur, chargement }: PropsDialogue) {
  return (
    <Feuille visible={visible} onFermer={onAnnuler}>
      <Text accessibilityRole="header" style={[typo.titreAlerte, styles.titre]}>
        {titre}
      </Text>
      <Text style={[typo.texte, { color: couleurs.texteSecondaire }]}>{texte}</Text>
      <View style={styles.choix}>
        <Bouton genre="secondaire" libelle={textes.commun.annuler} onPress={onAnnuler} style={styles.flex} />
        <Bouton
          genre="texte"
          libelle={confirmer}
          onPress={onConfirmer}
          chargement={chargement}
          couleurTexte={destructeur ? couleurs.nonRepere : couleurs.texte}
          style={styles.flex}
        />
      </View>
    </Feuille>
  );
}

const styles = StyleSheet.create({
  voile: { flex: 1, justifyContent: 'flex-end', backgroundColor: couleurs.voileFeuille },
  feuille: {
    backgroundColor: couleurs.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: espaces.marge,
    paddingTop: 10,
    width: '100%',
    maxWidth: espaces.largeurMax,
    alignSelf: 'center',
  },
  poignee: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: couleurs.filet, marginBottom: 16 },
  titre: { marginBottom: 8 },
  choix: { flexDirection: 'row', gap: 12, marginTop: 24 },
  flex: { flex: 1 },
});
