/**
 * Code d'appairage à six cases (SPEC §5.3) : chiffres seuls, remplissage case par case, collage accepté. Un seul
 * champ de saisie invisible porte le clavier numérique ; les six cases affichent ce qu'il contient.
 */
import { useImperativeHandle, useRef, type Ref } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';

import { textes } from '@/textes';
import { couleurs, polices } from '@/theme';

export const LONGUEUR_CODE = 6;

interface Props {
  valeur: string;
  onChange: (v: string) => void;
  erreur?: boolean;
  autoFocus?: boolean;
  desactive?: boolean;
  ref?: Ref<ChampCodeRef>;
}

export interface ChampCodeRef {
  focus: () => void;
}

export function chiffresSeuls(texte: string): string {
  return texte.replace(/\D/g, '').slice(0, LONGUEUR_CODE);
}

export function ChampCode({ valeur, onChange, erreur, autoFocus, desactive, ref }: Props) {
  const saisie = useRef<TextInputInstance>(null);
  useImperativeHandle(ref, () => ({ focus: () => saisie.current?.focus() }), []);
  const cases = Array.from({ length: LONGUEUR_CODE }, (_, i) => valeur[i] ?? '');

  return (
    <Pressable onPress={() => saisie.current?.focus()} accessible={false}>
      <View style={styles.cases} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {cases.map((c, i) => (
          <View
            key={i}
            style={[
              styles.case,
              erreur && { borderColor: couleurs.nonRepere },
              !erreur && i === valeur.length && styles.courante,
            ]}
          >
            <Text style={styles.chiffre}>{c}</Text>
          </View>
        ))}
      </View>
      <TextInput
        ref={saisie}
        testID="champ-code"
        accessibilityLabel={textes.relier.surtitreCode}
        value={valeur}
        onChangeText={(t) => onChange(chiffresSeuls(t))}
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={LONGUEUR_CODE}
        autoFocus={autoFocus}
        editable={!desactive}
        caretHidden
        style={styles.saisie}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cases: { flexDirection: 'row', gap: 6 },
  case: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    backgroundColor: couleurs.fond,
    borderWidth: 1,
    borderColor: couleurs.fond,
    alignItems: 'center',
    justifyContent: 'center',
  },
  courante: { borderColor: couleurs.filet },
  chiffre: { fontFamily: polices.barlowDemiGras, fontSize: 24, color: couleurs.texte, fontVariant: ['tabular-nums'] },
  saisie: { ...StyleSheet.absoluteFill, opacity: 0.01, color: 'transparent' },
});
