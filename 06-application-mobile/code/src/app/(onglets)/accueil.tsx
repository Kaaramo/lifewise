/** Accueil (SPEC §5.4) : pastille de collecte, anneau de vérification, objets suivis, rendez-vous du jour. */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Anneau } from '@/components/anneau';
import { Ecran } from '@/components/ecran';
import { Ligne } from '@/components/ligne';
import { PastilleCollecte } from '@/components/pastille-collecte';
import { PastilleEtat } from '@/components/pastille-etat';
import { Squelette } from '@/components/squelette';
import { Surtitre } from '@/components/surtitre';
import { Symbole } from '@/components/symbole';
import { TitreEcran } from '@/components/titre-ecran';
import { etatPastille, observationsDuJour, situationAccueil } from '@/lib/accueil';
import { useAlertes } from '@/lib/alertes/magasin';
import { ANNEAU_ETEINT, compteVus, couleursAnneau, tailleAnneau } from '@/lib/anneau';
import { api } from '@/lib/api';
import { heureLocale, memeJour } from '@/lib/heures';
import { notificationsAutorisees, ouvrirReglagesSysteme } from '@/lib/permissions';
import { lireEtatLocal } from '@/lib/stockage';
import { useDonnees } from '@/lib/use-donnees';
import { etats, nomsObjets, textes } from '@/textes';
import { couleurs, espaces, polices, typo } from '@/theme';

const t = textes.accueil;

function Chargement({ taille }: { taille: number }) {
  return (
    <View style={styles.chargement}>
      <Squelette largeur={160} hauteur={14} />
      <Squelette largeur={220} hauteur={32} style={{ marginTop: 12 }} />
      <Squelette largeur={taille} hauteur={taille} rayon={taille / 2} style={styles.anneau} />
      {[0, 1, 2].map((i) => (
        <Squelette key={i} largeur="100%" hauteur={34} style={{ marginTop: 16 }} />
      ))}
    </View>
  );
}

export default function Accueil() {
  const { width } = useWindowDimensions();
  const taille = tailleAnneau(Math.min(width, espaces.largeurMax));
  const { connexion, version } = useAlertes();
  const { donnees: etat, rafraichir } = useDonnees(() => api().etat(), 2_000);
  const [consentCamera, setConsentCamera] = useState(true);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    void lireEtatLocal().then((e) => setConsentCamera(e.consentements?.camera ?? true));
    void notificationsAutorisees().then(setNotifications);
  }, []);

  // Une alerte arrivée ou répondue : l'accueil se met à jour sans attendre le prochain passage.
  useEffect(() => {
    if (version > 0) void rafraichir();
  }, [version, rafraichir]);

  const pastille = etatPastille(etat, connexion);

  const entete = (
    <View style={styles.ligneHaute}>
      <Symbole taille={28} />
      <PastilleCollecte etat={pastille} />
    </View>
  );

  if (!etat) {
    return (
      <Ecran avecOnglets defilant>
        {entete}
        <Chargement taille={taille} />
      </Ecran>
    );
  }

  const situation = situationAccueil(etat, consentCamera);
  const objets = observationsDuJour(etat);
  const { vus, suivis } = compteVus(objets);
  const decision = etat.decision_du_jour;
  const avecDepart = Boolean(decision) && situation.anneau === 'objets';
  const rdv = etat.rendez_vous && memeJour(new Date(etat.rendez_vous.heure), new Date()) ? etat.rendez_vous : null;
  const teintes = avecDepart ? couleursAnneau(objets) : ANNEAU_ETEINT;
  const compte = avecDepart ? t.compte(vus, suivis) : t.compte(0, suivis);

  return (
    <Ecran avecOnglets defilant>
      {entete}

      {!notifications ? (
        <View style={styles.bandeau}>
          <Text style={[typo.texteSecondaire, styles.flex]}>{t.notificationsCoupees}</Text>
          <Pressable accessibilityRole="button" onPress={ouvrirReglagesSysteme} hitSlop={10}>
            <Text style={styles.lienBandeau}>{t.activerNotifications}</Text>
          </Pressable>
        </View>
      ) : null}

      <Surtitre style={styles.surtitre}>{situation.surtitre}</Surtitre>
      <TitreEcran style={styles.titre}>{situation.titre}</TitreEcran>

      {situation.anneau !== 'aucun' ? (
        <View style={styles.anneau}>
          <Anneau
            taille={taille}
            couleurs={teintes}
            libelle={`${compte} ${t.objetsVus}`}
            centre={
              <View style={styles.centre}>
                <Animated.Text key={compte} entering={FadeIn.duration(200)} style={typo.grandChiffre}>
                  {compte}
                </Animated.Text>
                <Surtitre style={styles.objetsVus}>{t.objetsVus}</Surtitre>
              </View>
            }
          />
        </View>
      ) : null}

      <Text style={[styles.phrase, situation.anneau === 'aucun' && styles.phraseSeule]}>{situation.phrase}</Text>

      {situation.anneau !== 'aucun' ? (
        <View style={styles.objets}>
          {objets.map((o) => {
            const idAlerte = avecDepart && o.etat !== 'vu' ? decision?.id : undefined;
            return (
              <Ligne
                key={o.label}
                chevron={Boolean(idAlerte)}
                onPress={idAlerte ? () => router.push({ pathname: '/alertes/[id]', params: { id: idAlerte } }) : undefined}
                libelleAccessible={`${nomsObjets[o.label]}, ${etats[o.etat]}`}
                gauche={<Text style={styles.nomObjet}>{nomsObjets[o.label]}</Text>}
                droite={avecDepart ? <PastilleEtat etat={o.etat} /> : undefined}
              />
            );
          })}
        </View>
      ) : null}

      {rdv ? (
        <View style={styles.agenda}>
          <View style={styles.flex}>
            <Surtitre>{t.surtitreAgenda}</Surtitre>
            <Text style={styles.titreRdv}>{rdv.titre}</Text>
          </View>
          <Text style={typo.heure}>{heureLocale(rdv.heure)}</Text>
        </View>
      ) : null}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  ligneHaute: { height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  chargement: { marginTop: 28 },
  bandeau: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: couleurs.surface,
  },
  lienBandeau: { fontFamily: polices.figtreeDemiGras, fontSize: 13, color: couleurs.texte, textDecorationLine: 'underline' },
  surtitre: { marginTop: 28 },
  titre: { marginTop: 8 },
  anneau: { alignSelf: 'center', marginTop: 24 },
  centre: { alignItems: 'center' },
  objetsVus: { marginTop: 2 },
  phrase: {
    marginTop: 20,
    textAlign: 'center',
    fontFamily: polices.figtreeLeger,
    fontSize: 17,
    lineHeight: 24,
    color: couleurs.texteSecondaire,
  },
  phraseSeule: { textAlign: 'left', marginTop: 12 },
  objets: { marginTop: 20 },
  nomObjet: { fontFamily: polices.figtreeDemiGras, fontSize: 17, color: couleurs.texte },
  agenda: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: couleurs.surface,
    borderRadius: espaces.rayonCarte,
    paddingHorizontal: espaces.margeCarte,
    paddingVertical: 14,
  },
  titreRdv: { marginTop: 6, fontFamily: polices.figtreeDemiGras, fontSize: 16, color: couleurs.texte },
});
