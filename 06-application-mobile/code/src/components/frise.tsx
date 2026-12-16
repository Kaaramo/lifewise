/**
 * Frise (SPEC §5.7, §6.13) : heure suspendue à gauche (Barlow 500 17 px), point 10 px et fil 1 px, puis titre et
 * détail. Une étape `creux` (rendez-vous à venir) a un point vide.
 */
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { couleurs, polices } from '@/theme';

export interface EtapeFrise {
  heure: string;
  titre: string;
  detail: ReactNode;
  creux?: boolean;
}

export function Frise({ etapes }: { etapes: EtapeFrise[] }) {
  return (
    <View>
      {etapes.map((e, i) => {
        const derniere = i === etapes.length - 1;
        return (
          <View key={`${e.heure}-${e.titre}`} style={styles.etape}>
            <Text style={styles.heure}>{e.heure}</Text>
            <View style={styles.axe}>
              <View style={[styles.point, e.creux && styles.creux]} />
              {derniere ? null : <View style={styles.fil} />}
            </View>
            <View style={[styles.corps, !derniere && { paddingBottom: 18 }]}>
              <Text style={styles.titre}>{e.titre}</Text>
              {typeof e.detail === 'string' ? <Text style={styles.detail}>{e.detail}</Text> : <View style={{ marginTop: 8 }}>{e.detail}</View>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  etape: { flexDirection: 'row', gap: 10 },
  heure: {
    width: 50,
    paddingTop: 1,
    fontFamily: polices.barlowMoyen,
    fontSize: 17,
    fontVariant: ['tabular-nums'],
    color: couleurs.texte,
  },
  axe: { width: 20, alignItems: 'center' },
  point: { width: 10, height: 10, marginTop: 6, borderRadius: 5, backgroundColor: couleurs.texte },
  creux: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: couleurs.texte },
  fil: { flex: 1, width: 1, marginTop: 4, backgroundColor: couleurs.filet },
  corps: { flex: 1, minWidth: 0 },
  titre: { fontFamily: polices.figtreeDemiGras, fontSize: 15, lineHeight: 20, color: couleurs.texte },
  detail: { marginTop: 2, fontFamily: polices.figtree, fontSize: 14, lineHeight: 19, color: couleurs.texteSecondaire },
});
