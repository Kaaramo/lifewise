/** Titre d'écran (SPEC §6.3) : Figtree 300, 32 px ; 28 px quand le texte système dépasse 130 % (SPEC §13). */
import { Text, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';

import { typo } from '@/theme';

interface Props {
  children: string;
  style?: StyleProp<TextStyle>;
  centre?: boolean;
}

export function TitreEcran({ children, style, centre }: Props) {
  const { fontScale } = useWindowDimensions();
  const reduit = fontScale > 1.3;
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={1.3}
      style={[
        typo.titreEcran,
        reduit && { fontSize: 28, lineHeight: 30 },
        centre && { textAlign: 'center' },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
