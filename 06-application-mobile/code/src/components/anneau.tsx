/**
 * Anneau de vérification (SPEC §5.0, §6.6) : trois arcs de 100° séparés de 20°, rayon 100 sur une boîte de 240,
 * trait 14 à extrémités rondes, sur une piste #121315 de 30. Couleur en fondu 300 ms ; un arc qui s'allume se trace
 * de 0 à 100° en 400 ms (SPEC §12).
 */
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { couleurs } from '@/theme';

const ArcAnime = Animated.createAnimatedComponent(Path);

export const TRACES_ARCS = [
  'M137.4 21.5 A100 100 0 0 1 214 154.2',
  'M196.6 184.3 A100 100 0 0 1 43.4 184.3',
  'M26 154.2 A100 100 0 0 1 102.6 21.5',
] as const;

/** Longueur d'un arc de 100° sur un rayon de 100. */
const LONGUEUR_ARC = (100 * Math.PI * 100) / 180;

function Arc({ trace, couleur, epaisseur }: { trace: string; couleur: string; epaisseur: number }) {
  const reduit = useReducedMotion();
  const allume = couleur !== couleurs.filet;
  const precedente = useSharedValue(couleur);
  const suivante = useSharedValue(couleur);
  const fondu = useSharedValue(1);
  const trace01 = useSharedValue(1);

  useEffect(() => {
    if (suivante.value === couleur) return;
    const sAllume = suivante.value === couleurs.filet && allume;
    precedente.value = suivante.value;
    suivante.value = couleur;
    fondu.value = 0;
    fondu.value = withTiming(1, { duration: reduit ? 100 : 300 });
    if (sAllume && !reduit) {
      trace01.value = 0;
      trace01.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.ease) });
    }
  }, [couleur, allume, reduit, precedente, suivante, fondu, trace01]);

  const props = useAnimatedProps(() => ({
    stroke: interpolateColor(fondu.value, [0, 1], [precedente.value, suivante.value]),
    strokeDashoffset: LONGUEUR_ARC * (1 - trace01.value),
  }));

  return (
    <ArcAnime
      d={trace}
      fill="none"
      strokeWidth={epaisseur}
      strokeLinecap="round"
      strokeDasharray={[LONGUEUR_ARC, LONGUEUR_ARC]}
      animatedProps={props}
    />
  );
}

interface Props {
  taille: number;
  couleurs: string[];
  centre?: ReactNode;
  /** Piste sombre sous les arcs (oui pour l'accueil, la pause et l'état vide). */
  piste?: boolean;
  /** Épaisseur du trait dans le repère de 240 (14 par défaut). */
  epaisseur?: number;
  libelle?: string;
}

export function Anneau({ taille, couleurs: teintes, centre, piste = true, epaisseur = 14, libelle }: Props) {
  return (
    <View
      style={{ width: taille, height: taille }}
      accessible={Boolean(libelle)}
      accessibilityLabel={libelle}
      accessibilityRole={libelle ? 'image' : undefined}
    >
      <Svg width={taille} height={taille} viewBox="0 0 240 240">
        {piste ? <Circle cx={120} cy={120} r={100} stroke={couleurs.pisteAnneau} strokeWidth={30} fill="none" /> : null}
        {TRACES_ARCS.map((trace, i) => (
          <Arc key={trace} trace={trace} couleur={teintes[i] ?? couleurs.filet} epaisseur={epaisseur} />
        ))}
      </Svg>
      {centre ? <View style={[StyleSheet.absoluteFill, styles.centre]}>{centre}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  centre: { alignItems: 'center', justifyContent: 'center' },
});
