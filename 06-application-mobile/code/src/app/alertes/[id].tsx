/** Détail d'une alerte (SPEC §5.7) : pourquoi ce rappel, les trois réponses, la correction de l'observation. */
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { EnTete } from '@/components/en-tete';
import { FeuilleCorrection } from '@/components/feuille-correction';
import { Frise, type EtapeFrise } from '@/components/frise';
import { PastilleEtat, PastilleObjet } from '@/components/pastille-etat';
import { Squelette } from '@/components/squelette';
import { Surtitre } from '@/components/surtitre';
import { TitreEcran } from '@/components/titre-ecran';
import { lireMagasin } from '@/lib/alertes/magasin';
import { api } from '@/lib/api';
import type { Action, AlertePassee, EtatObjet, Label, RendezVous } from '@/lib/contrat/schemas';
import { heureLocale, memeJour } from '@/lib/heures';
import { etatAlerte, issueDeReponse, jourAlerte, phraseRendezVous, texteDetail } from '@/lib/issues';
import { decisionNotifiee, titreNotification } from '@/lib/notifications';
import { repondreDepuisEcran } from '@/lib/repondre-ecran';
import { reponseDonnee } from '@/lib/reponses';
import { nomsObjets, textes } from '@/textes';
import { couleurs, polices, typo } from '@/theme';

const t = textes.detail;

interface Vue {
  alerte: AlertePassee;
  objets: { label: Label; etat: EtatObjet }[];
  rdv: RendezVous | null;
}

/** Retrouve l'alerte : liste du serveur, alerte en attente de l'écoute, ou décision notifiée. */
async function chargerVue(id: string): Promise<Vue | null> {
  let alerte: AlertePassee | null = null;
  try {
    const liste = await api().alertes(7);
    const trouvee = liste.find((e) => 'decision' in e && e.decision.id === id);
    if (trouvee && 'decision' in trouvee) alerte = trouvee;
  } catch {
    // Hors réseau : on se rabat sur ce que le téléphone connaît déjà.
  }
  if (!alerte) {
    const d = lireMagasin().enAttente.find((x) => x.id === id) ?? (await decisionNotifiee(id));
    if (!d) return null;
    alerte = { decision: d, reponse: null, repondue_a: null };
  }
  let objets = alerte.observations ?? [];
  let rdv = alerte.rendez_vous ?? null;
  if (objets.length === 0 || alerte.rendez_vous === undefined) {
    try {
      const e = await api().etat();
      if (e.decision_du_jour?.id === id) {
        if (objets.length === 0) objets = e.observations;
        if (alerte.rendez_vous === undefined) rdv = e.rendez_vous;
      }
    } catch {
      // Sans état : la frise montre ce que la décision dit, rien de plus.
    }
  }
  if (objets.length === 0) objets = alerte.decision.missing_objects.map((label) => ({ label, etat: 'non_repere' as const }));
  const local = await reponseDonnee(id);
  if (!alerte.reponse && local) alerte = { ...alerte, reponse: local.action, repondue_a: local.timestamp };
  return { alerte, objets, rdv };
}

export default function DetailAlerte() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [vue, setVue] = useState<Vue | null>(null);
  const [introuvable, setIntrouvable] = useState(false);
  const [envoi, setEnvoi] = useState<Action | null>(null);
  const [correction, setCorrection] = useState(false);

  const charger = useCallback(
    (garde: { actif: boolean } = { actif: true }) => {
      if (!id) return;
      void chargerVue(id).then((v) => {
        if (!garde.actif) return;
        setVue(v);
        setIntrouvable(!v);
      });
    },
    [id],
  );

  useEffect(() => {
    const garde = { actif: true };
    charger(garde);
    return () => {
      garde.actif = false;
    };
  }, [charger]);

  async function repondre(action: Action) {
    if (!vue) return;
    setEnvoi(action);
    try {
      await repondreDepuisEcran(vue.alerte.decision, action);
      if (router.canGoBack()) router.back();
      else charger();
    } finally {
      setEnvoi(null);
    }
  }

  if (introuvable) {
    return (
      <Ecran>
        <EnTete />
        <Text style={[typo.texte, styles.introuvable]}>{t.introuvable}</Text>
      </Ecran>
    );
  }

  if (!vue) {
    return (
      <Ecran>
        <EnTete />
        <Squelette largeur={140} hauteur={28} rayon={14} style={{ marginTop: 28 }} />
        <Squelette largeur="90%" hauteur={68} style={{ marginTop: 16 }} />
        <Squelette largeur="100%" hauteur={180} style={{ marginTop: 32 }} />
      </Ecran>
    );
  }

  const { alerte, objets, rdv } = vue;
  const d = alerte.decision;
  const maintenant = new Date();
  const quand = memeJour(new Date(d.timestamp), maintenant)
    ? t.aujourdhui(heureLocale(d.timestamp))
    : t.leJour(jourAlerte(d.timestamp, maintenant), heureLocale(d.timestamp));
  // Seule une alerte répondue perd ses boutons ; « sans réponse » laisse encore répondre.
  const issueAffichee = alerte.reponse ? issueDeReponse(alerte.reponse, alerte.repondue_a) : null;

  const etapes: EtapeFrise[] = [
    { heure: heureLocale(d.timestamp), titre: t.departDetecte, detail: t.porteOuverte },
    {
      heure: heureLocale(d.timestamp),
      titre: t.imageAnalysee,
      detail: (
        <View style={styles.minis}>
          {objets.map((o) => (
            <PastilleObjet key={o.label} etat={o.etat} nom={nomsObjets[o.label]} />
          ))}
        </View>
      ),
    },
  ];
  if (rdv) {
    etapes.push({ heure: heureLocale(rdv.heure), titre: rdv.titre, detail: phraseRendezVous(d.missing_objects), creux: true });
  }

  const pied = (
    <View style={styles.pied}>
      {issueAffichee ? (
        <Text style={[typo.texte, styles.issue]}>{issueAffichee.phrase}</Text>
      ) : (
        <>
          <Bouton libelle={t.rappeler} onPress={() => repondre('remind_5min')} chargement={envoi === 'remind_5min'} desactive={envoi !== null} />
          <View style={styles.grille}>
            <Bouton genre="secondaire" libelle={t.jeLAi} onPress={() => repondre('confirm')} chargement={envoi === 'confirm'} desactive={envoi !== null} style={styles.flex} />
            <Bouton genre="texte" libelle={t.ignorer} onPress={() => repondre('ignore')} chargement={envoi === 'ignore'} desactive={envoi !== null} style={styles.flex} />
          </View>
        </>
      )}
      <Pressable accessibilityRole="button" onPress={() => setCorrection(true)} hitSlop={8} style={styles.lien}>
        <Text style={styles.lienTexte}>{t.corriger}</Text>
      </Pressable>
    </View>
  );

  return (
    <Ecran defilant haut={0} pied={pied}>
      <EnTete droite={<Text style={styles.quand}>{quand}</Text>} />
      <View style={styles.pastille}>
        <PastilleEtat etat={etatAlerte({ ...alerte, observations: objets })} />
      </View>
      <TitreEcran style={styles.titre}>{titreNotification(d.message)}</TitreEcran>
      <Text style={[typo.texte, styles.texte]}>{texteDetail(d)}</Text>
      <Surtitre style={styles.surtitre}>{t.surtitrePourquoi}</Surtitre>
      <Frise etapes={etapes} />
      <FeuilleCorrection
        key={correction ? 'ouverte' : 'fermee'}
        visible={correction}
        onFermer={() => setCorrection(false)}
        observationId={d.observation_ids[0] ?? d.id}
        objets={objets}
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  introuvable: { marginTop: 28, color: couleurs.texteSecondaire },
  quand: { fontFamily: polices.barlowMoyen, fontSize: 15, color: couleurs.texteSecondaire, fontVariant: ['tabular-nums'] },
  pastille: { marginTop: 28 },
  titre: { marginTop: 16 },
  texte: { marginTop: 14, color: couleurs.texteSecondaire },
  surtitre: { marginTop: 26, marginBottom: 14 },
  minis: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pied: { gap: 8 },
  grille: { flexDirection: 'row', gap: 8 },
  issue: { textAlign: 'center', color: couleurs.texteSecondaire, paddingVertical: 12 },
  lien: { alignSelf: 'center', minHeight: 44, justifyContent: 'center' },
  lienTexte: { fontFamily: polices.figtree, fontSize: 13, color: couleurs.texteSecondaire, textDecorationLine: 'underline' },
});
