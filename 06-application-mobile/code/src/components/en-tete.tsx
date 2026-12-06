/** Ligne haute de 40 px : bouton retour à gauche, contenu facultatif à droite ou titre centré (SPEC §5.2, §5.7, §5.9). */
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { textes } from '@/textes';
import { couleurs, polices } from '@/theme';

interface Props {
  droite?: ReactNode;
  titre?: string;
  onRetour?: () => void;
}

export function EnTete({ droite, titre, onRetour }: Props) {
  const retour = onRetour ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View style={styles.ligne}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={textes.commun.retour}
        onPress={retour}
        hitSlop={8}
        style={styles.retour}
      >
        <ChevronLeft size={26} color={couleurs.texte} strokeWidth={1.75} />
      </Pressable>
      {titre ? (
        <Text accessibilityRole="header" numberOfLines={1} style={styles.titre}>
          {titre}
        </Text>
      ) : null}
      <View style={styles.droite}>{droite}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  retour: { width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  titre: {
    position: 'absolute',
    left: 48,
    right: 48,
    textAlign: 'center',
    fontFamily: polices.figtreeDemiGras,
    fontSize: 15,
    color: couleurs.texte,
  },
  droite: { minWidth: 44, alignItems: 'flex-end' },
});
