/** Surtitre (SPEC §6.2) : Barlow Condensed 700, 12 px, capitales écrites en toutes lettres. */
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { couleurs, typo } from '@/theme';

interface Props {
  children: string;
  couleur?: string;
  style?: StyleProp<TextStyle>;
}

export function enCapitales(texte: string): string {
  return texte.toLocaleUpperCase('fr-FR');
}

export function Surtitre({ children, couleur = couleurs.texteSecondaire, style }: Props) {
  return (
    <Text accessibilityRole="header" style={[typo.surtitre, { color: couleur }, style]}>
      {enCapitales(children)}
    </Text>
  );
}
