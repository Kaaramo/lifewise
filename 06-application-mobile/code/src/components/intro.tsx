/**
 * Entrée de l'application, à chaque lancement : le geste de fin de la vidéo de présentation. Les trois arcs du symbole
 * arrivent en points, se tracent depuis leur milieu, puis le symbole monte et le mot se dévoile dessous, dans la
 * composition empilée du logo. L'écran natif est un fond noir sans image : l'entrée part de ce noir.
 *
 * Les arcs sont des traits de rayon 92 et d'épaisseur 36 à extrémités droites : une fois tracés, ils couvrent
 * exactement les secteurs du symbole (rayons 74 à 110), sans retouche de sa géométrie.
 */
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { MOT_TRACES } from '@/components/mot';
import { couleurs } from '@/theme';

/** Affichage plein, puis fondu de sortie (ms). */
export const INTRO_DUREE = 2200;
export const INTRO_FONDU = 500;
/** Sans mouvement : le logo est posé d'emblée, tient un instant et s'efface. */
const DEBUT_REDUIT = 1700;

/** Composition empilée (`Marque/Logo/SVG/empile-couleur-sur-noir.svg`) : boîte 525 × 380, symbole à x 134,67. */
const SYMBOLE = 120;
const K = SYMBOLE / 256;
const LARGEUR = 525 * K;
const SYMBOLE_X = 134.67 * K;
const MOT_Y = 304;
const HAUTEUR = 378;
/** Décalage initial : le symbole seul au centre, puis la composition entière centrée. */
const MONTEE = (HAUTEUR / 2 - 128) * K;
/** Toile des points : ils partent à 330 du centre, hors de la boîte du symbole. */
const MARGE = 216;

const ARCS = [
  { a0: 215, a1: 325, couleur: couleurs.marque },
  { a0: 335, a1: 445, couleur: couleurs.marque },
  { a0: 95, a1: 205, couleur: couleurs.filet },
] as const;

const TraitAnime = Animated.createAnimatedComponent(Path);
const PointAnime = Animated.createAnimatedComponent(Circle);

function seg(t: number, a: number, b: number): number {
  'worklet';
  return Math.min(1, Math.max(0, (t - a) / (b - a)));
}
function sortieExpo(x: number): number {
  'worklet';
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}
function douce(x: number): number {
  'worklet';
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
function arc(a0: number, a1: number): string {
  'worklet';
  const p = (a: number) => [128 + 92 * Math.cos((a * Math.PI) / 180), 128 + 92 * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A92 92 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

function Arc({ t, a0, a1, couleur }: { t: SharedValue<number>; a0: number; a1: number; couleur: string }) {
  const milieu = (a0 + a1) / 2;
  const point = useAnimatedProps(() => {
    const vole = sortieExpo(seg(t.value, 0, 520));
    const rayon = 330 + (92 - 330) * vole;
    const angle = (milieu * Math.PI) / 180;
    return {
      cx: 128 + rayon * Math.cos(angle),
      cy: 128 + rayon * Math.sin(angle),
      r: t.value >= 470 ? 0 : 10 + 8 * vole,
      opacity: seg(t.value, 0, 120),
    };
  });
  const trait = useAnimatedProps(() => {
    const trace = sortieExpo(seg(t.value, 470, 1000));
    const demi = Math.max(0.5, ((a1 - a0) / 2) * trace);
    return { d: arc(milieu - demi, milieu + demi), strokeOpacity: t.value >= 470 ? 1 : 0 };
  });
  return (
    <>
      <PointAnime animatedProps={point} cx={128} cy={128} r={0} fill={couleur} />
      <TraitAnime animatedProps={trait} d={arc(milieu, milieu + 1)} fill="none" stroke={couleur} strokeWidth={36} />
    </>
  );
}

type Props = {
  /** L'application est prête dessous : la sortie attend ce moment. */
  pret: boolean;
  /** Lancement depuis une notification : l'entrée s'efface tout de suite. */
  abreger?: boolean;
  /** Premier dessin posé : l'écran natif peut se retirer sans éclair. */
  onAffichee?: () => void;
  onFin: () => void;
};

export function Intro({ pret, abreger = false, onAffichee, onFin }: Props) {
  const reduit = useReducedMotion();
  const t = useSharedValue(reduit ? DEBUT_REDUIT : 0);
  const sortie = useSharedValue(0);
  const [joue, setJoue] = useState(false);

  useEffect(() => {
    const debut = reduit ? DEBUT_REDUIT : 0;
    t.value = withTiming(INTRO_DUREE, { duration: INTRO_DUREE - debut, easing: Easing.linear });
    const minuterie = setTimeout(() => setJoue(true), INTRO_DUREE - debut);
    return () => clearTimeout(minuterie);
  }, [reduit, t]);

  const sortir = pret && (joue || abreger);
  useEffect(() => {
    if (!sortir) return;
    sortie.value = withTiming(1, { duration: INTRO_FONDU, easing: Easing.linear });
    const minuterie = setTimeout(onFin, INTRO_FONDU);
    return () => clearTimeout(minuterie);
  }, [sortir, onFin, sortie]);

  // Sortie en deux temps : le logo s'efface sur le noir, puis le noir s'ouvre sur l'écran. Jamais deux logos à la fois.
  const voile = useAnimatedStyle(() => ({ opacity: 1 - seg(sortie.value, 0.5, 1) }));
  const composition = useAnimatedStyle(() => ({
    opacity: 1 - seg(sortie.value, 0, 0.45),
    transform: [
      { translateY: MONTEE * (1 - douce(seg(t.value, 850, 1450))) },
      { scale: reduit ? 1 : 1 + 0.04 * seg(sortie.value, 0, 0.5) },
    ],
  }));
  const devoile = useAnimatedStyle(() => ({ width: LARGEUR * douce(seg(t.value, 950, 1650)) }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.fond, voile]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={onAffichee}
      testID="intro">
      <Animated.View style={[styles.composition, composition]}>
        <View style={styles.symbole}>
          <Svg
            width={(256 + 2 * MARGE) * K}
            height={(256 + 2 * MARGE) * K}
            viewBox={`${-MARGE} ${-MARGE} ${256 + 2 * MARGE} ${256 + 2 * MARGE}`}
            style={styles.toile}>
            {ARCS.map((a) => (
              <Arc key={a.a0} t={t} a0={a.a0} a1={a.a1} couleur={a.couleur} />
            ))}
          </Svg>
        </View>
        <View style={styles.mot}>
          <Animated.View style={[styles.fenetre, devoile]}>
            <Svg width={LARGEUR} height={74 * K} viewBox={`-4 ${MOT_Y - 374} 525 74`}>
              {MOT_TRACES.map((d) => (
                <Path key={d.slice(0, 24)} d={d} fill={couleurs.texte} />
              ))}
            </Svg>
          </Animated.View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fond: { backgroundColor: couleurs.fond, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  composition: { width: LARGEUR, height: HAUTEUR * K },
  symbole: { width: LARGEUR, height: SYMBOLE },
  toile: { position: 'absolute', left: SYMBOLE_X - MARGE * K, top: -MARGE * K },
  mot: { width: LARGEUR, height: 74 * K, marginTop: (MOT_Y - 256) * K },
  fenetre: { height: 74 * K, overflow: 'hidden' },
});
