/**
 * Sélecteur segmenté (SPEC §6.10) sur fond surface ; le choix actif est une pilule claire au texte sombre.
 * Sert aussi aux durées de pause et au choix du modèle de vision (`vitre`).
 */
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { couleurs, polices } from '@/theme';

export interface OptionSegment<C extends string> {
  cle: C;
  libelle: string;
}

interface Props<C extends string> {
  options: readonly OptionSegment<C>[];
  valeur: C;
  onChange: (c: C) => void;
  /** Hauteur d'un choix : 36 px par défaut, 44 px pour la durée de pause. */
  hauteur?: number;
  fond?: string;
  libelleGroupe?: string;
  desactive?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Segment<C extends string>({
  options,
  valeur,
  onChange,
  hauteur = 36,
  fond = couleurs.surface,
  libelleGroupe,
  desactive,
  style,
}: Props<C>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={libelleGroupe} style={[styles.groupe, { backgroundColor: fond }, style]}>
      {options.map((o) => {
        const actif = o.cle === valeur;
        return (
          <Pressable
            key={o.cle}
            accessibilityRole="radio"
            accessibilityLabel={o.libelle}
            accessibilityState={{ checked: actif, disabled: desactive }}
            disabled={desactive}
            onPress={() => onChange(o.cle)}
            style={[styles.option, { height: hauteur }, actif && styles.actif]}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[styles.libelle, { color: actif ? couleurs.fond : couleurs.texte }]}
            >
              {o.libelle}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  groupe: { flexDirection: 'row', borderRadius: 999, padding: 4, gap: 4 },
  option: { flex: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  actif: { backgroundColor: couleurs.texte },
  libelle: { fontFamily: polices.figtreeDemiGras, fontSize: 15 },
});
