/** Mini-anneau de 40 px de la bande des sept jours (SPEC §5.8, §6.7) : trois arcs de trait 5 px, sans piste. */
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { couleurs } from '@/theme';

import { TRACES_ARCS } from './anneau';

interface Props {
  couleur: string | null;
  taille?: number;
}

export function MiniAnneau({ couleur, taille = 40 }: Props) {
  const teinte = couleur ?? couleurs.filet;
  /** 5 px à l'écran pour une boîte de 240 réduite à `taille`. */
  const epaisseur = (5 * 240) / taille;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={taille} height={taille} viewBox="-12 -12 264 264">
        {TRACES_ARCS.map((trace) => (
          <Path key={trace} d={trace} stroke={teinte} strokeWidth={epaisseur} strokeLinecap="round" fill="none" />
        ))}
      </Svg>
    </View>
  );
}
