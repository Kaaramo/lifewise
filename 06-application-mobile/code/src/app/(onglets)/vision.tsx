/**
 * Laboratoire vision (SPEC §5.12) : YOLO-World en direct avec cadres, Moondream2 et LLaVA en photo avec description.
 * Aucune image n'est gardée sur le téléphone.
 */
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, Easing, cancelAnimation } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton } from '@/components/bouton';
import { CadreDetection } from '@/components/cadre-detection';
import { PointEtat } from '@/components/pastille-etat';
import { PastilleVitree } from '@/components/pastille-vitree';
import { PointPulse } from '@/components/point-pulse';
import { Segment } from '@/components/segment';
import { Surtitre } from '@/components/surtitre';
import { estErreurApi } from '@/lib/api';
import type { AnalyseVision, Label, ModeleVision } from '@/lib/contrat/schemas';
import { supprimerFichier } from '@/lib/fichiers';
import { analyserPhoto, boucleDirect } from '@/lib/vision/direct';
import { etiquetteDessous, formatDuree, formatScore, versViseur, type Rect } from '@/lib/vision/geometrie';
import { nomsObjets, textes } from '@/textes';
import { couleurs, espaces, polices } from '@/theme';

const t = textes.vision;
const HAUTEUR_VISEUR = 476;
const OBJETS: Label[] = ['phone', 'keys', 'wallet'];
const MODELES: { cle: ModeleVision; libelle: string }[] = [
  { cle: 'yolo-world', libelle: t.modeles['yolo-world'] },
  { cle: 'moondream2', libelle: t.modeles.moondream2 },
  { cle: 'llava-7b', libelle: t.modeles['llava-7b'] },
];

type Panne = 'injoignable' | 'indisponible' | null;

function AnneauCalcul() {
  const rotation = useSharedValue(0);
  useEffect(() => {
    rotation.value = withRepeat(withTiming(360, { duration: 1000, easing: Easing.linear }), -1);
    return () => cancelAnimation(rotation);
  }, [rotation]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));
  return <Animated.View style={[styles.anneauCalcul, style]} />;
}

export default function Vision() {
  const insets = useSafeAreaInsets();
  const actif = useIsFocused();
  const [permission, demander] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [largeur, setLargeur] = useState(390);
  const [modele, setModele] = useState<ModeleVision>('yolo-world');
  const [resultat, setResultat] = useState<AnalyseVision | null>(null);
  const [image, setImage] = useState<{ l: number; h: number } | null>(null);
  const [panne, setPanne] = useState<Panne>(null);
  const [calcul, setCalcul] = useState<number | null>(null);
  const [ecoule, setEcoule] = useState(0);
  const [pret, setPret] = useState(false);

  const direct = modele === 'yolo-world';
  const autorise = permission?.granted === true;

  function surErreur(e: unknown) {
    setPanne(estErreurApi(e, 'indisponible') ? 'indisponible' : 'injoignable');
    setResultat(null);
  }

  async function capturer(qualite: number): Promise<{ uri: string; largeur: number; hauteur: number }> {
    const photo = await camera.current?.takePictureAsync({ quality: qualite, shutterSound: false, skipProcessing: false });
    if (!photo) throw new Error('Caméra indisponible');
    return { uri: photo.uri, largeur: photo.width, hauteur: photo.height };
  }

  // Direct : une image à la fois, tant que l'onglet est visible.
  useEffect(() => {
    if (!actif || !autorise || !direct || !pret) return;
    let derniereSource = { largeur: 0, hauteur: 0 };
    const boucle = boucleDirect(
      async () => {
        const p = await capturer(0.5);
        derniereSource = { largeur: p.largeur, hauteur: p.hauteur };
        return p.uri;
      },
      (uri) => analyserPhoto(uri, 'yolo-world', derniereSource),
      (r) => {
        setPanne(null);
        setResultat(r);
        setImage({ l: derniereSource.largeur, h: derniereSource.hauteur });
      },
      undefined,
      surErreur,
    );
    return () => boucle.arreter();
  }, [actif, autorise, direct, pret]);

  // Temps écoulé affiché pendant le calcul d'une photo.
  useEffect(() => {
    if (calcul === null) return;
    const m = setInterval(() => setEcoule(Date.now() - calcul), 100);
    return () => clearInterval(m);
  }, [calcul]);

  async function photographier() {
    if (calcul !== null) return;
    let uri: string | null = null;
    try {
      const p = await capturer(0.8);
      uri = p.uri;
      setCalcul(Date.now());
      setEcoule(0);
      const r = await analyserPhoto(p.uri, modele, { largeur: p.largeur, hauteur: p.hauteur });
      setPanne(null);
      setResultat(r);
    } catch (e) {
      surErreur(e);
    } finally {
      supprimerFichier(uri);
      setCalcul(null);
    }
  }

  function choisirModele(m: ModeleVision) {
    setModele(m);
    setResultat(null);
    setPanne(null);
  }

  const viseur = { l: largeur, h: HAUTEUR_VISEUR };
  const cadres: { label: Label; rect: Rect; score: string }[] = [];
  if (direct && resultat && image && image.l > 0) {
    for (const o of resultat.objets) {
      if (!o.cadre || (o.confidence ?? 0) < resultat.seuil) continue;
      cadres.push({ label: o.label, rect: versViseur(o.cadre, image, viseur), score: formatScore(o.confidence ?? 0) });
    }
  }

  const duree = calcul !== null ? formatDuree(ecoule) : resultat ? formatDuree(resultat.duree_ms) : '…';

  let note = '';
  if (panne === 'injoignable') note = t.injoignable;
  else if (panne === 'indisponible') note = t.indisponible;
  else if (direct) note = t.noteYolo;
  else if (modele === 'llava-7b') note = resultat?.description ? `« ${resultat.description} »` : t.noteLlava;
  else note = resultat?.description ? `« ${resultat.description} »` : t.notePhoto;

  return (
    <View style={[styles.racine, { paddingTop: 0 }]} onLayout={(e) => setLargeur(Math.min(e.nativeEvent.layout.width, espaces.largeurMax))}>
      <View style={styles.colonne}>
        <View style={[styles.viseur, { height: HAUTEUR_VISEUR }]}>
          {autorise ? (
            <CameraView
              ref={camera}
              style={StyleSheet.absoluteFill}
              facing="back"
              active={actif}
              animateShutter={false}
              onCameraReady={() => setPret(true)}
            />
          ) : (
            <View style={styles.permission}>
              <Text style={styles.textePermission}>{t.permission}</Text>
              <Bouton libelle={t.autoriser} onPress={() => void demander()} style={styles.boutonPermission} />
            </View>
          )}

          {cadres.map((c, i) => (
            <CadreDetection
              key={c.label}
              rect={c.rect}
              nom={nomsObjets[c.label]}
              score={c.score}
              dessous={etiquetteDessous(c.rect, cadres.slice(0, i).map((x) => x.rect))}
            />
          ))}

          {autorise ? (
            <>
              <View style={[styles.hautViseur, { top: insets.top + 12 }]}>
                <PastilleVitree>
                  {panne === 'injoignable' ? (
                    <PointPulse couleur={couleurs.nonRepere} />
                  ) : (
                    <PointPulse couleur={couleurs.vu} anime />
                  )}
                  <Text style={styles.texteVitre}>{panne === 'injoignable' ? t.horsLigne : direct ? t.direct : t.photo}</Text>
                </PastilleVitree>
                <PastilleVitree>
                  <Text style={styles.texteVitre}>{t.parImage(duree)}</Text>
                </PastilleVitree>
              </View>

              <View style={styles.basViseur}>
                {!direct ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t.declencheur}
                    accessibilityState={{ busy: calcul !== null }}
                    disabled={calcul !== null}
                    onPress={() => void photographier()}
                    style={styles.declencheur}
                  >
                    {calcul !== null ? <AnneauCalcul /> : null}
                    <View style={styles.declencheurInterieur} />
                  </Pressable>
                ) : null}
                {calcul === null ? (
                  <Segment
                    libelleGroupe={t.surtitreVoit}
                    options={MODELES}
                    valeur={modele}
                    onChange={choisirModele}
                    fond={couleurs.vitre}
                    style={styles.selecteur}
                  />
                ) : null}
              </View>
            </>
          ) : null}
        </View>

        <View style={styles.dessous}>
          <View style={styles.entete}>
            <Surtitre>{t.surtitreVoit}</Surtitre>
            <Text style={styles.ou}>{t.calculOrdinateur}</Text>
          </View>
          {OBJETS.map((label) => {
            if (panne === 'injoignable') {
              return (
                <View key={label} style={styles.ligne}>
                  <Text style={styles.nom}>{nomsObjets[label]}</Text>
                </View>
              );
            }
            const o = resultat?.objets.find((x) => x.label === label);
            const vu = Boolean(o) && (direct ? (o?.confidence ?? 0) >= (resultat?.seuil ?? 1) : true);
            const valeur = !resultat
              ? ''
              : direct
                ? vu && o?.confidence !== undefined
                  ? formatScore(o.confidence)
                  : t.nonRepere
                : vu
                  ? label === 'keys'
                    ? t.decritesFeminin
                    : t.decrit
                  : t.nonDecrit;
            return (
              <View key={label} style={styles.ligne} accessible accessibilityLabel={`${nomsObjets[label]} ${valeur}`}>
                {resultat ? <PointEtat etat={vu ? 'vu' : 'non_repere'} /> : <PointEtat etat="neutre" />}
                <Text style={[styles.nom, styles.flex]}>{nomsObjets[label]}</Text>
                <Text style={[styles.score, !vu && { color: couleurs.texteSecondaire }]}>{valeur}</Text>
              </View>
            );
          })}
          <Text style={styles.note}>{note}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, backgroundColor: couleurs.fond, alignItems: 'center' },
  colonne: { flex: 1, width: '100%', maxWidth: espaces.largeurMax },
  flex: { flex: 1 },
  viseur: { width: '100%', overflow: 'hidden', backgroundColor: couleurs.surface },
  permission: { flex: 1, padding: espaces.marge, justifyContent: 'center', gap: 20 },
  textePermission: { fontFamily: polices.figtree, fontSize: 15, lineHeight: 22, color: couleurs.texte, textAlign: 'center' },
  boutonPermission: { alignSelf: 'stretch' },
  hautViseur: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  texteVitre: { fontFamily: polices.figtreeDemiGras, fontSize: 13, color: couleurs.texte },
  basViseur: { position: 'absolute', left: 16, right: 16, bottom: 16, gap: 16, alignItems: 'center' },
  selecteur: { alignSelf: 'stretch' },
  declencheur: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
  declencheurInterieur: { width: 56, height: 56, borderRadius: 28, backgroundColor: couleurs.texte },
  anneauCalcul: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: couleurs.filet,
    borderTopColor: couleurs.texte,
  },
  dessous: { paddingHorizontal: espaces.marge, paddingTop: 18 },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ou: { fontFamily: polices.figtree, fontSize: 13, color: couleurs.texteSecondaire },
  ligne: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.filet,
  },
  nom: { fontFamily: polices.figtreeDemiGras, fontSize: 16, color: couleurs.texte },
  score: { fontFamily: polices.barlowMoyen, fontSize: 15, color: couleurs.texte, fontVariant: ['tabular-nums'] },
  note: { marginTop: 12, fontFamily: polices.figtree, fontSize: 13, lineHeight: 18, color: couleurs.texteSecondaire },
});
