/** Relier le boîtier, étape 2 sur 2 (SPEC §5.3) ; sert aussi au rôle caméra (`?role=camera`). */
import { router, useLocalSearchParams } from 'expo-router';
import { Bluetooth, Camera, TextAlignStart } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { ChampCode, LONGUEUR_CODE, type ChampCodeRef } from '@/components/champ-code';
import { Ecran } from '@/components/ecran';
import { EnTete } from '@/components/en-tete';
import { Ligne } from '@/components/ligne';
import { PastilleEtat } from '@/components/pastille-etat';
import { PisteEtapes } from '@/components/piste-etapes';
import { Squelette } from '@/components/squelette';
import { Surtitre } from '@/components/surtitre';
import { TitreEcran } from '@/components/titre-ecran';
import { api, estErreurApi, extra } from '@/lib/api';
import { adresseValide, DELAI_RECHERCHE, decouvrir, hoteAffiche, relierEtEntrer } from '@/lib/liaison';
import { enregistrerServeur, lireNomBoitier, type Role } from '@/lib/stockage';
import { textes } from '@/textes';
import { couleurs, espaces, polices, typo } from '@/theme';

const t = textes.relier;

type Recherche = 'en_cours' | 'trouve' | 'absent';
type Erreur = 'code' | 'injoignable' | null;

export default function Relier() {
  const params = useLocalSearchParams<{ role?: string }>();
  const role: Role = params.role === 'camera' ? 'camera' : 'utilisateur';

  const [recherche, setRecherche] = useState<Recherche>('en_cours');
  const [hote, setHote] = useState<string | null>(null);
  const [nomBoitier, setNomBoitier] = useState<string>(t.nomBoitierParDefaut);
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState<Erreur>(null);
  const [liaison, setLiaison] = useState(false);
  const [saisieManuelle, setSaisieManuelle] = useState(false);
  const [adresse, setAdresse] = useState('');
  const [adresseErreur, setAdresseErreur] = useState<string | null>(null);
  const [verification, setVerification] = useState(false);
  const champ = useRef<ChampCodeRef>(null);

  const decouvrirBoitier = useCallback(() => {
    let fini = false;
    const minuteur = setTimeout(() => {
      if (!fini) {
        fini = true;
        setRecherche('absent');
      }
    }, DELAI_RECHERCHE);
    decouvrir()
      .then((h) => {
        if (fini) return;
        fini = true;
        clearTimeout(minuteur);
        setHote(h);
        setRecherche(h ? 'trouve' : 'absent');
      })
      .catch(() => {
        if (fini) return;
        fini = true;
        clearTimeout(minuteur);
        setRecherche('absent');
      });
    return () => {
      fini = true;
      clearTimeout(minuteur);
    };
  }, []);

  useEffect(() => decouvrirBoitier(), [decouvrirBoitier]);

  function chercher() {
    setRecherche('en_cours');
    setErreur(null);
    decouvrirBoitier();
  }

  useEffect(() => {
    void lireNomBoitier().then((n) => n && setNomBoitier(n));
  }, []);

  useEffect(() => {
    if (recherche === 'trouve') champ.current?.focus();
  }, [recherche]);

  async function chercherAdresse() {
    const a = adresse.trim();
    if (!adresseValide(a)) {
      setAdresseErreur(t.adresseInvalide);
      return;
    }
    setAdresseErreur(null);
    setVerification(true);
    try {
      if (await api().sante(a)) {
        await enregistrerServeur(a);
        setHote(a);
        setRecherche('trouve');
        setErreur(null);
      } else {
        setErreur('injoignable');
      }
    } finally {
      setVerification(false);
    }
  }

  async function relier() {
    if (!hote || code.length !== LONGUEUR_CODE) return;
    setLiaison(true);
    setErreur(null);
    try {
      await relierEtEntrer(code, role, hote);
    } catch (e) {
      if (estErreurApi(e, 'code_refuse')) {
        setErreur('code');
        setCode('');
        champ.current?.focus();
      } else {
        setErreur('injoignable');
      }
    } finally {
      setLiaison(false);
    }
  }

  const pied = (
    <View style={styles.pied}>
      <Bouton
        libelle={t.relier}
        onPress={relier}
        chargement={liaison}
        desactive={code.length !== LONGUEUR_CODE || !hote}
      />
      <Pressable
        accessibilityRole="link"
        onPress={() => router.replace('/bienvenue')}
        hitSlop={8}
        style={styles.lien}
      >
        <Text style={styles.lienTexte}>{t.pasDeBoitier}</Text>
      </Pressable>
    </View>
  );

  return (
    <Ecran defilant haut={0} pied={pied}>
      <EnTete />
      <View style={styles.piste}>
        <PisteEtapes n={2} total={2} />
      </View>
      <TitreEcran>{t.titre}</TitreEcran>
      <Text style={[typo.texte, styles.texte]}>{t.texte}</Text>

      {recherche === 'en_cours' ? (
        <View style={styles.carte} accessibilityLabel={t.recherche}>
          <View style={styles.boitier}>
            <Squelette largeur={48} hauteur={48} rayon={12} style={{ backgroundColor: couleurs.fond }} />
            <Text style={[typo.texteSecondaire, styles.flex]}>{t.recherche}</Text>
          </View>
          <Squelette largeur="100%" hauteur={52} rayon={12} style={{ backgroundColor: couleurs.fond, marginTop: 28 }} />
        </View>
      ) : null}

      {recherche === 'trouve' && hote ? (
        <View style={styles.carte}>
          <View style={styles.boitier}>
            <View style={styles.vignette}>
              <Camera size={24} color={couleurs.texte} strokeWidth={1.75} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.nomBoitier}>{nomBoitier}</Text>
              <Text style={[typo.texteSecondaire, styles.adresse]}>{t.adresse(hoteAffiche(hote))}</Text>
            </View>
            <PastilleEtat etat="vu" mot={t.pret} />
          </View>
          <Surtitre style={styles.surtitreCode}>{t.surtitreCode}</Surtitre>
          <ChampCode
            ref={champ}
            valeur={code}
            onChange={(v) => {
              setCode(v);
              if (erreur === 'code') setErreur(null);
            }}
            erreur={erreur === 'code'}
            desactive={liaison}
          />
          {erreur === 'code' ? <Text style={styles.erreur}>{t.codeRefuse}</Text> : null}
        </View>
      ) : null}

      {recherche === 'absent' ? <Text style={[typo.texte, styles.absent]}>{t.aucunBoitier}</Text> : null}

      {erreur === 'injoignable' ? (
        <View style={styles.injoignable}>
          <Text style={[typo.texte, { color: couleurs.texteSecondaire }]}>{t.injoignable}</Text>
          <Bouton genre="texte" libelle={textes.commun.reessayer} onPress={() => (hote ? relier() : chercher())} style={styles.reessayer} />
        </View>
      ) : null}

      <Surtitre style={styles.surtitreAbsent}>{t.surtitreAbsent}</Surtitre>
      {extra().BLUETOOTH_LIAISON ? (
        <Ligne
          hauteur={72}
          chevron
          gauche={
            <View style={styles.ligneIcone}>
              <Bluetooth size={24} color={couleurs.texte} strokeWidth={1.75} />
              <View style={styles.flex}>
                <Text style={styles.titreLigne}>{t.bluetooth}</Text>
                <Text style={typo.texteSecondaire}>{t.bluetoothSous}</Text>
              </View>
            </View>
          }
        />
      ) : null}
      <Ligne
        hauteur={56}
        chevron={!saisieManuelle}
        onPress={() => setSaisieManuelle((v) => !v)}
        libelleAccessible={t.saisirAdresse}
        gauche={
          <View style={styles.ligneIcone}>
            <TextAlignStart size={24} color={couleurs.texte} strokeWidth={1.75} />
            <Text style={styles.titreLigne}>{t.saisirAdresse}</Text>
          </View>
        }
      />
      {saisieManuelle ? (
        <View style={styles.champAdresse}>
          <TextInput
            accessibilityLabel={t.champAdresse}
            value={adresse}
            onChangeText={(v) => {
              setAdresse(v);
              setAdresseErreur(null);
            }}
            placeholder={t.exempleAdresse}
            placeholderTextColor={couleurs.texteSecondaire}
            keyboardType="url"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={chercherAdresse}
            style={[styles.saisie, adresseErreur && { borderColor: couleurs.nonRepere }]}
          />
          {adresseErreur ? <Text style={styles.erreur}>{adresseErreur}</Text> : null}
          <Bouton genre="secondaire" libelle={t.chercherAdresse} onPress={chercherAdresse} chargement={verification} />
        </View>
      ) : null}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  piste: { marginTop: 16, marginBottom: 28 },
  texte: { marginTop: 14, color: couleurs.texteSecondaire },
  carte: {
    marginTop: 28,
    backgroundColor: couleurs.surface,
    borderRadius: espaces.rayonCarte,
    padding: espaces.margeCarte,
  },
  boitier: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  vignette: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: couleurs.fond,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nomBoitier: { fontFamily: polices.figtreeDemiGras, fontSize: 16, lineHeight: 21, color: couleurs.texte },
  adresse: { fontVariant: ['tabular-nums'] },
  surtitreCode: { marginTop: 24, marginBottom: 12 },
  erreur: { marginTop: 10, fontFamily: polices.figtree, fontSize: 13, lineHeight: 18, color: couleurs.nonRepere },
  absent: { marginTop: 28, color: couleurs.texte },
  injoignable: { marginTop: 16, gap: 4 },
  reessayer: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  surtitreAbsent: { marginTop: 32, marginBottom: 4 },
  ligneIcone: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  titreLigne: { fontFamily: polices.figtreeDemiGras, fontSize: 16, color: couleurs.texte },
  champAdresse: { marginTop: 16, gap: 12 },
  saisie: {
    height: 52,
    borderRadius: 12,
    backgroundColor: couleurs.surface,
    borderWidth: 1,
    borderColor: couleurs.surface,
    paddingHorizontal: 16,
    fontFamily: polices.figtree,
    fontSize: 16,
    color: couleurs.texte,
  },
  pied: { gap: 16, alignItems: 'stretch' },
  lien: { alignSelf: 'center', minHeight: 44, justifyContent: 'center' },
  lienTexte: { fontFamily: polices.figtree, fontSize: 13, color: couleurs.texteSecondaire, textAlign: 'center' },
});
