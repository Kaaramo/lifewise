/**
 * Barre d'onglets (SPEC §5.0, §6.18) : 84 px dont 24 px de zone sûre basse, filet haut, cinq onglets égaux. Icônes de
 * 24 px au trait de 1,75 px, tracées comme dans les maquettes ; l'onglet actif a son icône pleine.
 */
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { textes } from '@/textes';
import { couleurs, typo } from '@/theme';

type NomOnglet = 'accueil' | 'alertes' | 'vision' | 'historique' | 'reglages';

function Icone({ nom, actif }: { nom: NomOnglet; actif: boolean }) {
  const c = actif ? couleurs.texte : couleurs.texteSecondaire;
  const plein = actif ? couleurs.texte : 'none';
  const trait = { stroke: c, strokeWidth: 1.75 };
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {nom === 'accueil' ? <Path d="M4 11l8-6.5 8 6.5V20H4z" fill={plein} strokeLinejoin="round" {...trait} /> : null}
      {nom === 'alertes' ? (
        <>
          <Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" fill={plein} strokeLinejoin="round" {...trait} />
          <Path d="M10 20.5h4" strokeLinecap="round" {...trait} />
        </>
      ) : null}
      {nom === 'vision' ? (
        <>
          <Path
            d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"
            fill="none"
            strokeLinecap="round"
            {...trait}
          />
          <Circle cx={12} cy={12} r={3.2} fill={plein} {...trait} />
        </>
      ) : null}
      {nom === 'historique' ? (
        <>
          <Circle cx={12} cy={12} r={8.2} fill={plein} {...trait} />
          <Path d="M12 7.5V12l3 2" fill="none" strokeLinecap="round" stroke={actif ? couleurs.fond : c} strokeWidth={1.75} />
        </>
      ) : null}
      {nom === 'reglages' ? (
        <>
          <Path d="M4 7h10M18 7h2M4 17h2M10 17h10" fill="none" strokeLinecap="round" {...trait} />
          <Circle cx={16} cy={7} r={2.2} fill={plein} {...trait} />
          <Circle cx={8} cy={17} r={2.2} fill={plein} {...trait} />
        </>
      ) : null}
    </Svg>
  );
}

const ONGLETS: Record<NomOnglet, string> = textes.onglets;

function estOnglet(nom: string): nom is NomOnglet {
  return nom in ONGLETS;
}

export function BarreOnglets({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.barre, { paddingBottom: Math.max(insets.bottom, 24) }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        if (!estOnglet(route.name)) return null;
        const actif = index === state.index;
        const libelle = ONGLETS[route.name];
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={libelle}
            accessibilityState={{ selected: actif }}
            onPress={() => {
              const evenement = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!actif && !evenement.defaultPrevented) navigateToTab(route.key);
            }}
            style={styles.onglet}
          >
            <Icone nom={route.name} actif={actif} />
            <Text style={[typo.onglet, { color: actif ? couleurs.texte : couleurs.texteSecondaire }]} maxFontSizeMultiplier={1.2}>
              {libelle}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barre: {
    flexDirection: 'row',
    paddingTop: 10,
    paddingHorizontal: 8,
    minHeight: 84,
    backgroundColor: couleurs.fond,
    borderTopWidth: 1,
    borderTopColor: couleurs.filet,
  },
  onglet: { flex: 1, alignItems: 'center', gap: 4, minHeight: 44 },
});
