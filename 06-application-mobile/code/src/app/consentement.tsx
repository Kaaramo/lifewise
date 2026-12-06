/** Consentement, étape 1 sur 2 (SPEC §5.2) : un interrupteur par capteur, conservation des images. */
import { router } from 'expo-router';
import { Calendar, Camera, ChartNoAxesColumn, DoorClosed, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { EnTete } from '@/components/en-tete';
import { Interrupteur } from '@/components/interrupteur';
import { PisteEtapes } from '@/components/piste-etapes';
import { Segment } from '@/components/segment';
import { Surtitre } from '@/components/surtitre';
import { TitreEcran } from '@/components/titre-ecran';
import { CONSERVATIONS } from '@/lib/choix';
import type { Consentements, Conservation } from '@/lib/contrat/schemas';
import { demanderAgenda } from '@/lib/permissions';
import { enregistrerConsentements } from '@/lib/stockage';
import { textes } from '@/textes';
import { couleurs, polices, typo } from '@/theme';

const t = textes.consentement;

type Cle = 'camera' | 'capteurs' | 'agenda' | 'habitudes';

const LIGNES: { cle: Cle; titre: string; sous: string; Icone: LucideIcon }[] = [
  { cle: 'camera', titre: t.camera, sous: t.cameraSous, Icone: Camera },
  { cle: 'capteurs', titre: t.capteurs, sous: t.capteursSous, Icone: DoorClosed },
  { cle: 'agenda', titre: t.agenda, sous: t.agendaSous, Icone: Calendar },
  { cle: 'habitudes', titre: t.habitudes, sous: t.habitudesSous, Icone: ChartNoAxesColumn },
];

export default function Consentement() {
  const [choix, setChoix] = useState<Record<Cle, boolean>>({
    camera: true,
    capteurs: true,
    agenda: true,
    habitudes: false,
  });
  const [conservation, setConservation] = useState<Conservation>('jamais');
  const [envoi, setEnvoi] = useState(false);

  async function accepter() {
    setEnvoi(true);
    try {
      const agenda = choix.agenda ? await demanderAgenda() : false;
      const c: Consentements = { ...choix, agenda, horodatage: new Date().toISOString() };
      await enregistrerConsentements(c, conservation);
      router.push('/relier');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Ecran defilant haut={0} pied={<Bouton libelle={t.accepter} onPress={accepter} chargement={envoi} />}>
      <EnTete />
      <View style={styles.piste}>
        <PisteEtapes n={1} total={2} />
      </View>
      <TitreEcran>{t.titre}</TitreEcran>
      <Text style={[typo.texte, styles.texte]}>{t.texte}</Text>
      <View style={styles.lignes}>
        {LIGNES.map(({ cle, titre, sous, Icone }) => (
          <View key={cle} style={styles.ligne}>
            <Icone size={24} color={couleurs.texte} strokeWidth={1.75} style={styles.icone} />
            <View style={styles.ligneTexte}>
              <Text style={styles.titreLigne}>{titre}</Text>
              <Text style={[typo.texteSecondaire, styles.sous]}>{sous}</Text>
            </View>
            <Interrupteur
              libelle={titre}
              valeur={choix[cle]}
              onChange={(v) => setChoix((c) => ({ ...c, [cle]: v }))}
            />
          </View>
        ))}
      </View>
      <Surtitre style={styles.surtitre}>{t.surtitreConservation}</Surtitre>
      <Segment
        libelleGroupe={t.surtitreConservation}
        options={CONSERVATIONS}
        valeur={conservation}
        onChange={setConservation}
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  piste: { marginTop: 16, marginBottom: 28 },
  texte: { marginTop: 14, color: couleurs.texteSecondaire },
  lignes: { marginTop: 20 },
  ligne: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.filet,
  },
  icone: { alignSelf: 'flex-start', marginTop: 2 },
  ligneTexte: { flex: 1, gap: 2 },
  titreLigne: { fontFamily: polices.figtreeDemiGras, fontSize: 16, lineHeight: 21, color: couleurs.texte },
  sous: { fontSize: 14, lineHeight: 19 },
  surtitre: { marginTop: 28, marginBottom: 12 },
});
