/** Collecte en pause (SPEC §5.11) : la pause démarre à l'ouverture, jusqu'à 18:00 par défaut. */
import { router } from 'expo-router';
import { Pause as IconePause } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Anneau } from '@/components/anneau';
import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { EnTete } from '@/components/en-tete';
import { Dialogue } from '@/components/feuille';
import { Surtitre } from '@/components/surtitre';
import { TitreEcran } from '@/components/titre-ecran';
import { ANNEAU_ETEINT } from '@/lib/anneau';
import { api } from '@/lib/api';
import type { Reglages } from '@/lib/contrat/schemas';
import { annulerReprise, programmerReprise } from '@/lib/notifications';
import { choixDepuisFin, finDePause, libelleFin, type ChoixPause } from '@/lib/pause';
import { modifierPlusieursAvecRetour } from '@/lib/reglages';
import { textes } from '@/textes';
import { couleurs, polices, typo } from '@/theme';

const t = textes.pause;

const CHOIX: { cle: ChoixPause; libelle: string }[] = [
  { cle: 'heure', libelle: t.uneHeure },
  { cle: 'soir', libelle: t.soir },
  { cle: 'demain', libelle: t.demain },
];

function retourAccueil() {
  router.navigate('/(onglets)/accueil');
}

export default function PauseCollecte() {
  const [reglages, setReglages] = useState<Reglages | null>(null);
  const [choix, setChoix] = useState<ChoixPause | null>('soir');
  const [fin, setFin] = useState<Date | null>(null);
  const [envoi, setEnvoi] = useState<'reprendre' | 'arreter' | null>(null);
  const [dialogue, setDialogue] = useState(false);
  const lancee = useRef(false);

  async function appliquer(c: ChoixPause, r: Reglages) {
    const f = finDePause(c, new Date(), r.plage);
    setChoix(c);
    setFin(f);
    const apres = await modifierPlusieursAvecRetour({ pause_jusqua: f.toISOString() }, r);
    setReglages(apres);
    if (apres.pause_jusqua) await programmerReprise(new Date(apres.pause_jusqua));
  }

  // La pause démarre à l'ouverture si la caméra était active ; sinon l'écran montre la pause en cours.
  useEffect(() => {
    if (lancee.current) return;
    lancee.current = true;
    void api()
      .reglages()
      .then(async (r) => {
        setReglages(r);
        const enCours = r.pause_jusqua && new Date(r.pause_jusqua).getTime() > Date.now() ? new Date(r.pause_jusqua) : null;
        if (enCours) {
          setFin(enCours);
          setChoix(choixDepuisFin(enCours, new Date(), r.plage));
          return;
        }
        await appliquer('soir', r);
      })
      .catch(() => {
        const f = finDePause('soir', new Date(), { debut: '07:30' });
        setFin(f);
      });
  }, []);

  async function reprendre() {
    if (!reglages) return;
    setEnvoi('reprendre');
    try {
      await modifierPlusieursAvecRetour({ pause_jusqua: null }, reglages);
      await annulerReprise();
      retourAccueil();
    } finally {
      setEnvoi(null);
    }
  }

  async function arreter() {
    if (!reglages) return;
    setEnvoi('arreter');
    try {
      await modifierPlusieursAvecRetour({ collecte_active: false, pause_jusqua: null }, reglages);
      await annulerReprise();
      setDialogue(false);
      retourAccueil();
    } finally {
      setEnvoi(null);
    }
  }

  const libelle = fin ? libelleFin(choix ?? 'soir', fin) : '';

  const pied = (
    <View style={styles.pied}>
      <Bouton libelle={t.reprendre} onPress={reprendre} chargement={envoi === 'reprendre'} desactive={!reglages} />
      <Bouton genre="secondaire" libelle={t.arreter} onPress={() => setDialogue(true)} desactive={!reglages} />
    </View>
  );

  return (
    <Ecran defilant haut={0} pied={pied}>
      <EnTete />
      <View style={styles.anneau}>
        <Anneau
          taille={200}
          couleurs={ANNEAU_ETEINT}
          centre={
            <View style={styles.centre}>
              <IconePause size={36} color={couleurs.texte} fill={couleurs.texte} strokeWidth={1.75} />
              <Surtitre>{t.enPause}</Surtitre>
            </View>
          }
        />
      </View>
      <TitreEcran centre style={styles.titre}>
        {t.titre(libelle)}
      </TitreEcran>
      <Text style={[typo.texte, styles.texte]}>{t.texte}</Text>
      <Surtitre style={styles.surtitre}>{t.surtitreDuree}</Surtitre>
      <View style={styles.choix} accessibilityRole="radiogroup">
        {CHOIX.map((c) => {
          const actif = c.cle === choix;
          return (
            <Pressable
              key={c.cle}
              accessibilityRole="radio"
              accessibilityState={{ checked: actif, disabled: !reglages }}
              disabled={!reglages}
              onPress={() => reglages && void appliquer(c.cle, reglages)}
              style={[styles.pilule, actif && styles.piluleActive]}
            >
              <Text style={[styles.libelle, actif && { color: couleurs.fond }]}>{c.libelle}</Text>
            </Pressable>
          );
        })}
      </View>
      <Dialogue
        visible={dialogue}
        titre={t.arreterTitre}
        texte={t.arreterTexte}
        confirmer={t.arreterBouton}
        destructeur
        chargement={envoi === 'arreter'}
        onConfirmer={arreter}
        onAnnuler={() => setDialogue(false)}
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  anneau: { alignSelf: 'center', marginTop: 32 },
  centre: { alignItems: 'center', gap: 14 },
  titre: { marginTop: 32 },
  texte: { marginTop: 12, textAlign: 'center', color: couleurs.texteSecondaire },
  surtitre: { marginTop: 32, marginBottom: 12 },
  choix: { flexDirection: 'row', gap: 8 },
  pilule: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: couleurs.filet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  piluleActive: { backgroundColor: couleurs.texte, borderColor: couleurs.texte },
  libelle: { fontFamily: polices.figtreeDemiGras, fontSize: 15, color: couleurs.texte, fontVariant: ['tabular-nums'] },
  pied: { gap: 8 },
});
