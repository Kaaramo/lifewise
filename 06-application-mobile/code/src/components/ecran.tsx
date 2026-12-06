/**
 * Cadre commun des écrans (SPEC §6.1) : fond, zones sûres, marges 20 px, contenu limité à 430 px et centré.
 * `pied` reste fixé en bas (bouton principal à 32 px du bas) ; `defilant` met le contenu dans un ScrollView.
 */
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { couleurs, espaces } from '@/theme';

interface Props {
  children: ReactNode;
  pied?: ReactNode;
  defilant?: boolean;
  /** Écran posé au-dessus de la barre d'onglets : pas de zone sûre basse. */
  avecOnglets?: boolean;
  /** Retire les marges latérales (viseurs pleine largeur). */
  pleineLargeur?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Marge supplémentaire sous la zone sûre haute (20 par défaut : la ligne haute de 40 px est centrée à 40). */
  haut?: number;
}

export function Ecran({ children, pied, defilant, avecOnglets, pleineLargeur, style, haut = 20 }: Props) {
  const insets = useSafeAreaInsets();
  const marge = pleineLargeur ? 0 : espaces.marge;
  const basPied = avecOnglets ? 16 : Math.max(insets.bottom, 0) + 32;

  const contenu = defilant ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[{ paddingHorizontal: marge, paddingTop: haut, paddingBottom: pied ? 24 : 32 }, style]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, { paddingHorizontal: marge, paddingTop: haut }, style]}>{children}</View>
  );

  return (
    <View style={[styles.racine, { paddingTop: insets.top }]}>
      <View style={styles.colonne}>
        {contenu}
        {pied ? <View style={{ paddingHorizontal: espaces.marge, paddingBottom: basPied, paddingTop: 12 }}>{pied}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, backgroundColor: couleurs.fond, alignItems: 'center' },
  colonne: { flex: 1, width: '100%', maxWidth: espaces.largeurMax },
  flex: { flex: 1 },
});
