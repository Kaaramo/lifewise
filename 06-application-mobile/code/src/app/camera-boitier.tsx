/**
 * Caméra du boîtier (SPEC §5.13) : ce téléphone, posé face à la porte, joue le boîtier. L'écran reste allumé ;
 * « Simuler un départ » envoie une image à la chaîne, qui prévient le téléphone de l'utilisateur.
 */
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useKeepAwake } from 'expo-keep-awake';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { router } from 'expo-router';
import { DoorOpen } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton } from '@/components/bouton';
import { Dialogue } from '@/components/feuille';
import { PastilleEtat } from '@/components/pastille-etat';
import { PastilleVitree } from '@/components/pastille-vitree';
import { PointPulse } from '@/components/point-pulse';
import { Surtitre } from '@/components/surtitre';
import { extra } from '@/lib/api';
import { envoyerDepart, mouvementDetecte, peutEnvoyerAuto, type ResultatDepart } from '@/lib/capture';
import { supprimerFichier } from '@/lib/fichiers';
import { heureLocale } from '@/lib/heures';
import { oublierRole } from '@/lib/stockage';
import { formatScore, versViseur } from '@/lib/vision/geometrie';
import { textes } from '@/textes';
import { couleurs, espaces, polices, typo } from '@/theme';

const t = textes.cameraBoitier;
const HAUT_PANNEAU = 572;
const INTERVALLE_MOUVEMENT = 500;

type Etat = { genre: 'attente' } | { genre: 'envoi' } | { genre: 'envoyee'; resultat: ResultatDepart } | { genre: 'echec' };

export default function CameraBoitier() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // Panneau à 572 px sur l'écran de référence ; sur un petit écran, il garde 272 px pour ses textes et boutons.
  const hautPanneau = Math.min(HAUT_PANNEAU, height - 272);
  const hauteurApercu = hautPanneau + 28;
  const [permission, demander] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [etat, setEtat] = useState<Etat>({ genre: 'attente' });
  const [pret, setPret] = useState(false);
  const [dialogue, setDialogue] = useState(false);
  const [premierPlan, setPremierPlan] = useState(true);
  const dernierEnvoiAuto = useRef<Date | null>(null);
  const envoiEnCours = useRef(false);

  const autorise = permission?.granted === true;

  // En arrière-plan, la capture est suspendue ; au retour, l'écran revient en attente.
  useEffect(() => {
    const abonnement = AppState.addEventListener('change', (s) => {
      const actif = s === 'active';
      setPremierPlan(actif);
      if (actif) setEtat({ genre: 'attente' });
    });
    return () => abonnement.remove();
  }, []);

  async function capturer() {
    const photo = await camera.current?.takePictureAsync({ quality: 0.9, shutterSound: false });
    if (!photo) throw new Error('Caméra indisponible');
    return { uri: photo.uri, largeur: photo.width, hauteur: photo.height };
  }

  async function simuler() {
    if (envoiEnCours.current) return;
    envoiEnCours.current = true;
    setEtat({ genre: 'envoi' });
    try {
      const resultat = await envoyerDepart(capturer);
      setEtat({ genre: 'envoyee', resultat });
    } catch {
      setEtat({ genre: 'echec' });
    } finally {
      envoiEnCours.current = false;
    }
  }

  // La détection appelle toujours la dernière version de « simuler ».
  const simulerCourant = useRef(simuler);
  useEffect(() => {
    simulerCourant.current = simuler;
  });

  // Détection automatique du départ, seulement si `extra.detectionMouvement` est activé.
  useEffect(() => {
    if (!extra().detectionMouvement || !autorise || !pret || !premierPlan) return;
    let poidsPrecedent: number | null = null;
    let actif = true;
    const minuteur = setInterval(async () => {
      if (!actif || envoiEnCours.current || !camera.current) return;
      let uri: string | null = null;
      let vignette: string | null = null;
      try {
        const photo = await camera.current.takePictureAsync({ quality: 0.1, shutterSound: false, skipProcessing: true });
        uri = photo.uri;
        const rendu = await ImageManipulator.manipulate(photo.uri).resize({ width: 32, height: null }).renderAsync();
        const r = await rendu.saveAsync({ compress: 0.5, format: SaveFormat.JPEG, base64: true });
        vignette = r.uri;
        const poids = r.base64?.length ?? 0;
        const maintenant = new Date();
        if (mouvementDetecte(poidsPrecedent, poids) && peutEnvoyerAuto(dernierEnvoiAuto.current, maintenant)) {
          dernierEnvoiAuto.current = maintenant;
          void simulerCourant.current();
        }
        poidsPrecedent = poids;
      } catch {
        // Une image ratée n'arrête pas la surveillance du mouvement.
      } finally {
        supprimerFichier(uri);
        supprimerFichier(vignette);
      }
    }, INTERVALLE_MOUVEMENT);
    return () => {
      actif = false;
      clearInterval(minuteur);
    };
  }, [autorise, pret, premierPlan]);

  async function arreter() {
    setDialogue(false);
    await oublierRole();
    router.replace('/bienvenue');
  }

  const envoyee = etat.genre === 'envoyee' ? etat.resultat : null;
  const viseur = { l: width, h: hauteurApercu };
  const cadre = envoyee?.cadrePersonne ? versViseur(envoyee.cadrePersonne, envoyee.image, viseur) : null;

  let surtitre: string = t.enAttente;
  if (envoyee) surtitre = t.depart(heureLocale(envoyee.heure));

  return (
    <View style={styles.racine}>
      <View style={[styles.apercu, { height: hauteurApercu }]}>
        {autorise ? (
          <CameraView
            ref={camera}
            style={StyleSheet.absoluteFill}
            facing="back"
            active={premierPlan}
            animateShutter={false}
            onCameraReady={() => setPret(true)}
          />
        ) : null}

        {envoyee?.personne !== undefined ? (
          cadre ? (
            <View
              accessible
              accessibilityLabel={`${t.personne} ${formatScore(envoyee.personne)}`}
              style={[styles.cadre, { left: cadre.gauche, top: cadre.haut, width: cadre.largeur, height: cadre.hauteur }]}
            >
              <View style={styles.etiquette}>
                <Text style={styles.texteEtiquette}>{t.personne}</Text>
                <Text style={styles.scoreEtiquette}>{formatScore(envoyee.personne)}</Text>
              </View>
            </View>
          ) : (
            <View style={[styles.etiquette, styles.etiquetteSeule, { top: insets.top + 16 }]}>
              <Text style={styles.texteEtiquette}>{t.personne}</Text>
              <Text style={styles.scoreEtiquette}>{formatScore(envoyee.personne)}</Text>
            </View>
          )
        ) : null}

        <View style={[styles.pastilles, { bottom: hauteurApercu - hautPanneau + 16 }]}>
          <PastilleVitree>
            <PointPulse couleur={autorise ? couleurs.vu : couleurs.texteSecondaire} anime={autorise && premierPlan} />
            <Text style={styles.texteVitre}>{t.cameraDuBoitier}</Text>
          </PastilleVitree>
          {envoyee?.porteOuverte ? (
            <PastilleVitree>
              <DoorOpen size={18} color={couleurs.texte} strokeWidth={1.75} />
              <Text style={styles.texteVitre}>{t.porteOuverte}</Text>
            </PastilleVitree>
          ) : null}
        </View>
      </View>

      <View style={[styles.panneau, { top: hautPanneau, paddingBottom: Math.max(insets.bottom, 0) + 32 }]}>
        <View style={styles.colonne}>
          <View style={styles.ligneEtat}>
            <Surtitre couleur={couleurs.texte}>{surtitre}</Surtitre>
            {envoyee ? <PastilleEtat etat="vu" mot={t.imageEnvoyee} /> : null}
            {etat.genre === 'echec' ? <PastilleEtat etat="non_repere" mot={t.echec} /> : null}
          </View>
          <Text style={[typo.texte, styles.texte]}>{autorise ? t.texte : t.permission}</Text>
          {etat.genre === 'echec' ? (
            <Bouton genre="texte" libelle={textes.commun.reessayer} onPress={() => void simuler()} style={styles.reessayer} />
          ) : null}
          <View style={styles.flex} />
          <View style={styles.grille}>
            {autorise ? (
              <Bouton
                libelle={t.simuler}
                onPress={() => void simuler()}
                chargement={etat.genre === 'envoi'}
                desactive={!pret}
                style={{ flex: 1.4 }}
              />
            ) : (
              <Bouton libelle={t.autoriser} onPress={() => void demander()} style={{ flex: 1.4 }} />
            )}
            <Bouton genre="secondaire" libelle={t.arreter} onPress={() => setDialogue(true)} style={styles.flex} />
          </View>
        </View>
      </View>

      <Dialogue
        visible={dialogue}
        titre={t.arreterTitre}
        texte={t.arreterTexte}
        confirmer={t.arreterBouton}
        destructeur
        onAnnuler={() => setDialogue(false)}
        onConfirmer={() => void arreter()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, backgroundColor: couleurs.fond },
  flex: { flex: 1 },
  apercu: { width: '100%', overflow: 'hidden', backgroundColor: couleurs.surface },
  cadre: { position: 'absolute', borderWidth: 2, borderColor: couleurs.texte, borderRadius: 10 },
  etiquette: {
    position: 'absolute',
    left: 6,
    top: 6,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: couleurs.texte,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  etiquetteSeule: { left: 16 },
  texteEtiquette: { fontFamily: polices.figtreeGras, fontSize: 12, color: couleurs.fond },
  scoreEtiquette: { fontFamily: polices.barlowDemiGras, fontSize: 12, color: couleurs.fond, fontVariant: ['tabular-nums'] },
  pastilles: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  texteVitre: { fontFamily: polices.figtreeDemiGras, fontSize: 14, color: couleurs.texte },
  panneau: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: couleurs.fond,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    alignItems: 'center',
  },
  colonne: { flex: 1, width: '100%', maxWidth: espaces.largeurMax, paddingHorizontal: espaces.marge, paddingTop: 22 },
  ligneEtat: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 28, gap: 12 },
  texte: { marginTop: 16, color: couleurs.texteSecondaire },
  reessayer: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  grille: { flexDirection: 'row', gap: 10 },
});
