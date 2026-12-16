/** Piste d'étapes (SPEC §5.2, §6.11) : sur sa propre ligne, pleine largeur, segments de 4 px. */
import { StyleSheet, View } from 'react-native';

import { textes } from '@/textes';
import { couleurs } from '@/theme';

import { Surtitre } from './surtitre';

interface Props {
  n: number;
  total: number;
}

export function PisteEtapes({ n, total }: Props) {
  return (
    <View style={styles.piste}>
      <Surtitre>{textes.commun.etape(n, total)}</Surtitre>
      <View
        style={styles.segments}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: n }}
      >
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={[styles.segment, { backgroundColor: i < n ? couleurs.texte : couleurs.filet }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  piste: { gap: 12 },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2 },
});
