/** Symbole LIFEWISE (anneau incomplet), tracé de `Marque/Logo/SVG/symbole-couleur-sur-noir.svg`, sans retouche. */
import Svg, { G, Path } from 'react-native-svg';

import { couleurs } from '@/theme';

/** Le petit symbole (anneau plus épais, écarts plus larges) sert à 32 px et moins, comme le prévoit le jeu du logo. */
const GRAND = {
  orange:
    'M37.89 64.91 A110 110 0 0 1 218.11 64.91 L188.62 85.56 A74 74 0 0 0 67.38 85.56 Z M227.69 81.51 A110 110 0 0 1 137.59 237.58 L134.45 201.72 A74 74 0 0 0 195.07 96.73 Z',
  gris: 'M118.41 237.58 A110 110 0 0 1 28.31 81.51 L60.93 96.73 A74 74 0 0 0 121.55 201.72 Z',
};
const PETIT = {
  orange:
    'M34.74 52.48 A120 120 0 0 1 221.26 52.48 L179.29 86.46 A66 66 0 0 0 76.71 86.46 Z M240.03 85.00 A120 120 0 0 1 146.77 246.52 L138.32 193.19 A66 66 0 0 0 189.62 104.35 Z',
  gris: 'M109.23 246.52 A120 120 0 0 1 15.97 85.00 L66.38 104.35 A66 66 0 0 0 117.68 193.19 Z',
};

export function Symbole({ taille }: { taille: number }) {
  const traces = taille <= 32 ? PETIT : GRAND;
  return (
    <Svg width={taille} height={taille} viewBox="0 0 256 256" accessibilityLabel="LIFEWISE" accessibilityRole="image">
      <G>
        <Path fill={couleurs.marque} d={traces.orange} />
        <Path fill={couleurs.filet} d={traces.gris} />
      </G>
    </Svg>
  );
}
