/**
 * Feuille « Corriger l'observation » (SPEC §5.7) : pour chaque objet suivi, « Il était là » ou « Il n'était pas là »,
 * puis envoi à la route de correction partagée avec l'application web.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { api, estErreurApi } from '@/lib/api';
import type { EtatObjet, Label } from '@/lib/contrat/schemas';
import { nomsObjets, textes } from '@/textes';
import { couleurs, polices } from '@/theme';

import { Bouton } from './bouton';
import { Feuille } from './feuille';
import { Segment } from './segment';
import { afficherToast } from './toast';

type Presence = 'present' | 'absent';

interface Props {
  visible: boolean;
  onFermer: () => void;
  observationId: string;
  objets: { label: Label; etat: EtatObjet }[];
}

const t = textes.correction;

export function FeuilleCorrection({ visible, onFermer, observationId, objets }: Props) {
  // La feuille est remontée à chaque ouverture (clé côté parent) : son état part des observations du moment.
  const [choix, setChoix] = useState<Record<string, Presence>>(() =>
    Object.fromEntries(objets.map((o) => [o.label, o.etat === 'vu' ? 'present' : 'absent'])),
  );
  const [envoi, setEnvoi] = useState(false);

  async function envoyer() {
    setEnvoi(true);
    try {
      await api().corriger(
        observationId,
        objets.map((o) => ({ label: o.label, present: choix[o.label] === 'present' })),
      );
      afficherToast(t.merci);
      onFermer();
    } catch (e) {
      afficherToast(estErreurApi(e, 'injoignable') || estErreurApi(e, 'delai') ? textes.commun.pasDeReseau : textes.commun.reglageNonEnregistre);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Feuille visible={visible} onFermer={onFermer} titre={t.titre}>
      <View style={styles.liste}>
        {objets.map((o) => {
          const feminin = o.label === 'keys';
          return (
            <View key={o.label} style={styles.objet}>
              <Text style={styles.nom}>{nomsObjets[o.label]}</Text>
              <Segment<Presence>
                libelleGroupe={nomsObjets[o.label]}
                fond={couleurs.fond}
                valeur={choix[o.label] ?? 'absent'}
                onChange={(v) => setChoix((c) => ({ ...c, [o.label]: v }))}
                options={[
                  { cle: 'present', libelle: feminin ? t.presentFeminin : t.present },
                  { cle: 'absent', libelle: feminin ? t.absentFeminin : t.absent },
                ]}
              />
            </View>
          );
        })}
      </View>
      <Bouton libelle={t.envoyer} onPress={envoyer} chargement={envoi} style={styles.bouton} />
    </Feuille>
  );
}

const styles = StyleSheet.create({
  liste: { gap: 16, marginTop: 8 },
  objet: { gap: 8 },
  nom: { fontFamily: polices.figtreeDemiGras, fontSize: 15, color: couleurs.texte },
  bouton: { marginTop: 24 },
});
