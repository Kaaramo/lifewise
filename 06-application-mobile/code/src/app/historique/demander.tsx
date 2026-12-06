/** Demander à LIFEWISE (SPEC §5.9) : une question sur ses départs, une synthèse avec sa part d'incertitude. */
import { router } from 'expo-router';
import { ArrowUp } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton } from '@/components/bouton';
import { EnTete } from '@/components/en-tete';
import { GraphiqueDeparts } from '@/components/graphique-departs';
import { couleurEtat } from '@/components/pastille-etat';
import { Symbole } from '@/components/symbole';
import { api, estErreurApi } from '@/lib/api';
import { questionSchema, type ReponseQuestion } from '@/lib/contrat/schemas';
import { textes } from '@/textes';
import { couleurs, espaces, polices, typo } from '@/theme';

const t = textes.demander;

type Echange =
  | { question: string; etat: 'attente' }
  | { question: string; etat: 'reponse'; reponse: ReponseQuestion }
  | { question: string; etat: 'erreur'; message: string };

const couleurCertitude = { sure: couleurs.vu, moyenne: couleurs.aVerifier, faible: couleurs.nonRepere } as const;

function Point({ indice }: { indice: number }) {
  const reduit = useReducedMotion();
  const opacite = useSharedValue(0.3);
  useEffect(() => {
    if (reduit) return;
    opacite.value = withDelay(
      indice * 150,
      withRepeat(withSequence(withTiming(1, { duration: 300 }), withTiming(0.3, { duration: 600 })), -1),
    );
  }, [indice, reduit, opacite]);
  const style = useAnimatedStyle(() => ({ opacity: opacite.value }));
  return <Animated.View style={[styles.point, style]} />;
}

function Attente() {
  return (
    <View style={styles.points} accessibilityLabel={t.attente} accessibilityRole="progressbar">
      {[0, 1, 2].map((i) => (
        <Point key={i} indice={i} />
      ))}
    </View>
  );
}

function Reponse({ reponse }: { reponse: ReponseQuestion }) {
  return (
    <Animated.View entering={FadeIn.duration(200)}>
      <Text style={styles.synthese}>{reponse.synthese}</Text>
      {reponse.serie && reponse.serie.length > 0 ? <GraphiqueDeparts serie={reponse.serie} /> : null}
      {reponse.detail ? <Text style={[typo.texte, styles.detail]}>{reponse.detail}</Text> : null}
      <View style={styles.certitude}>
        <View style={[styles.pointCertitude, { backgroundColor: couleurCertitude[reponse.certitude] }]} />
        <Text style={[typo.texteSecondaire, styles.flex]}>
          {t.certitude[reponse.certitude]}
          {reponse.raison_certitude}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function Demander() {
  const insets = useSafeAreaInsets();
  const [question, setQuestion] = useState('');
  const [echanges, setEchanges] = useState<Echange[]>([]);
  const [habitudes, setHabitudes] = useState<boolean | null>(null);
  const defilement = useRef<ScrollView>(null);

  useEffect(() => {
    api()
      .reglages()
      .then((r) => setHabitudes(r.consentements.habitudes))
      .catch(() => setHabitudes(true));
  }, []);

  const enAttente = echanges.some((e) => e.etat === 'attente');
  const valide = questionSchema.safeParse({ question }).success;
  const derniere = echanges[echanges.length - 1];
  const suggestions =
    derniere?.etat === 'reponse' && derniere.reponse.suggestions.length > 0
      ? derniere.reponse.suggestions
      : echanges.length === 0
        ? t.suggestionsParDefaut
        : [];

  async function envoyer(texte: string) {
    const q = texte.trim();
    if (!questionSchema.safeParse({ question: q }).success || enAttente) return;
    setQuestion('');
    setEchanges((l) => [...l, { question: q, etat: 'attente' }]);
    let suivant: Echange;
    try {
      suivant = { question: q, etat: 'reponse', reponse: await api().question(q) };
    } catch (e) {
      suivant = { question: q, etat: 'erreur', message: estErreurApi(e, 'delai') ? t.delai : t.erreur };
    }
    setEchanges((l) => [...l.slice(0, -1), suivant]);
  }

  if (habitudes === false) {
    return (
      <View style={[styles.racine, { paddingTop: insets.top }]}>
        <View style={styles.contenu}>
          <EnTete titre={t.titre} />
          <View style={styles.refus}>
            <Text style={[typo.texte, { color: couleurs.texteSecondaire }]}>{t.habitudesRefusees}</Text>
            <Bouton genre="texte" libelle={t.activer} onPress={() => router.navigate('/(onglets)/reglages')} style={styles.activer} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.racine, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.contenu}>
        <View style={styles.marges}>
          <EnTete titre={t.titre} />
        </View>
        <ScrollView
          ref={defilement}
          style={styles.flex}
          contentContainerStyle={styles.fil}
          onContentSizeChange={() => defilement.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
        >
          {echanges.map((e, i) => (
            <View key={`${i}-${e.question}`} style={styles.echange}>
              <View style={styles.bulle}>
                <Text style={styles.texteBulle}>{e.question}</Text>
              </View>
              <View style={styles.signature}>
                <Symbole taille={20} />
                <Text style={styles.nom}>{t.lifewise}</Text>
              </View>
              {e.etat === 'attente' ? <Attente /> : null}
              {e.etat === 'reponse' ? <Reponse reponse={e.reponse} /> : null}
              {e.etat === 'erreur' ? (
                <View>
                  <Text style={[typo.texte, styles.erreur]}>{e.message}</Text>
                  <Bouton
                    genre="texte"
                    libelle={textes.commun.reessayer}
                    onPress={() => {
                      setEchanges((l) => l.filter((_, j) => j !== i));
                      void envoyer(e.question);
                    }}
                    style={styles.activer}
                  />
                </View>
              ) : null}
            </View>
          ))}
        </ScrollView>

        <View style={[styles.bas, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
          {suggestions.length > 0 ? (
            <View style={styles.suggestions}>
              {suggestions.map((s) => (
                <Pressable
                  key={s}
                  accessibilityRole="button"
                  disabled={enAttente}
                  onPress={() => void envoyer(s)}
                  style={({ pressed }) => [styles.suggestion, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.texteSuggestion}>{s}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <View style={styles.saisie}>
            <TextInput
              accessibilityLabel={t.placeholder}
              value={question}
              onChangeText={setQuestion}
              placeholder={t.placeholder}
              placeholderTextColor={couleurs.texteSecondaire}
              maxLength={300}
              returnKeyType="send"
              onSubmitEditing={() => void envoyer(question)}
              style={styles.champ}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.envoyer}
              accessibilityState={{ disabled: !valide || enAttente }}
              disabled={!valide || enAttente}
              onPress={() => void envoyer(question)}
              style={[styles.envoyer, (!valide || enAttente) && { opacity: 0.4 }]}
            >
              <ArrowUp size={20} color={couleurs.surMarque} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, backgroundColor: couleurs.fond, alignItems: 'center' },
  contenu: { flex: 1, width: '100%', maxWidth: espaces.largeurMax },
  marges: { paddingHorizontal: espaces.marge, paddingTop: 20 },
  flex: { flex: 1 },
  fil: { paddingHorizontal: espaces.marge, paddingBottom: 16 },
  echange: { marginTop: 24 },
  bulle: {
    alignSelf: 'flex-end',
    maxWidth: 270,
    backgroundColor: couleurs.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 6,
    borderBottomLeftRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  texteBulle: { fontFamily: polices.figtree, fontSize: 15, lineHeight: 21, color: couleurs.texte },
  signature: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24 },
  nom: { fontFamily: polices.figtree, fontSize: 13, color: couleurs.texteSecondaire },
  synthese: { marginTop: 12, fontFamily: polices.figtreeLeger, fontSize: 22, lineHeight: 28, color: couleurs.texte },
  detail: { marginTop: 20 },
  certitude: { flexDirection: 'row', gap: 12, marginTop: 16, alignItems: 'flex-start' },
  pointCertitude: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  points: { flexDirection: 'row', gap: 6, marginTop: 16, height: 16, alignItems: 'center' },
  point: { width: 8, height: 8, borderRadius: 4, backgroundColor: couleurs.texteSecondaire },
  erreur: { marginTop: 12, color: couleurs.texteSecondaire },
  activer: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  refus: { marginTop: 28, paddingHorizontal: espaces.marge, gap: 4 },
  bas: { paddingHorizontal: espaces.marge, paddingTop: 8, gap: 12 },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestion: {
    minHeight: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: couleurs.filet,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  texteSuggestion: { fontFamily: polices.figtreeDemiGras, fontSize: 14, color: couleurs.texte },
  saisie: {
    height: 52,
    borderRadius: 26,
    backgroundColor: couleurs.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 6,
    gap: 8,
  },
  champ: { flex: 1, height: 52, fontFamily: polices.figtree, fontSize: 16, color: couleurs.texte },
  envoyer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: couleurs.marque,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
