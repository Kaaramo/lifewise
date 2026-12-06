/** Alertes (SPEC §5.6) : la carte de l'alerte en attente, puis les alertes de la semaine et leur issue. */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Anneau } from '@/components/anneau';
import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { PastilleEtat, PointEtat } from '@/components/pastille-etat';
import { Squelette } from '@/components/squelette';
import { Surtitre } from '@/components/surtitre';
import { TitreEcran } from '@/components/titre-ecran';
import { useAlertes } from '@/lib/alertes/magasin';
import { ANNEAU_ETEINT } from '@/lib/anneau';
import { api } from '@/lib/api';
import type { Action, AlertePassee, Decision, ElementAlertes } from '@/lib/contrat/schemas';
import { heureLocale } from '@/lib/heures';
import { etatAlerte, issue, jourAlerte, surtitreAlertes } from '@/lib/issues';
import { contenuNotification, titreNotification } from '@/lib/notifications';
import { repondreDepuisEcran } from '@/lib/repondre-ecran';
import { useDonnees } from '@/lib/use-donnees';
import { textes } from '@/textes';
import { couleurs, espaces, polices, typo } from '@/theme';

const t = textes.alertes;

function ouvrir(id: string) {
  router.push({ pathname: '/alertes/[id]', params: { id } });
}

function CarteEnAttente({ decision, passee, onRepondue }: { decision: Decision; passee?: AlertePassee; onRepondue: () => void }) {
  const [envoi, setEnvoi] = useState<Action | null>(null);
  const rdv = passee?.rendez_vous ? { heure: passee.rendez_vous.heure } : null;
  const corps = contenuNotification(decision, rdv).body;

  async function repondre(action: Action) {
    setEnvoi(action);
    try {
      await repondreDepuisEcran(decision, action);
      onRepondue();
    } finally {
      setEnvoi(null);
    }
  }

  return (
    <View style={styles.carte}>
      <Pressable accessibilityRole="button" onPress={() => ouvrir(decision.id)}>
        <View style={styles.carteHaut}>
          <PastilleEtat etat={passee ? etatAlerte(passee) : 'non_repere'} />
          <Text style={styles.heureCarte}>{heureLocale(decision.timestamp)}</Text>
        </View>
        <Text style={[typo.titreAlerte, styles.titreCarte]}>{titreNotification(decision.message)}</Text>
        <Text style={[typo.texte, styles.corps]}>{corps}</Text>
      </Pressable>
      <View style={styles.grille}>
        <Bouton compact libelle={t.dans5min} onPress={() => repondre('remind_5min')} chargement={envoi === 'remind_5min'} desactive={envoi !== null} style={styles.flex} />
        <Bouton compact genre="secondaire" libelle={t.jeLAi} onPress={() => repondre('confirm')} chargement={envoi === 'confirm'} desactive={envoi !== null} style={styles.flex} />
        <Bouton compact genre="texte" libelle={t.ignorer} onPress={() => repondre('ignore')} chargement={envoi === 'ignore'} desactive={envoi !== null} style={styles.flex} />
      </View>
    </View>
  );
}

function LigneAlerte({ element, maintenant }: { element: ElementAlertes; maintenant: Date }) {
  const estCollecte = 'type' in element;
  const heure = estCollecte ? element.heure : element.decision.timestamp;
  const titre = estCollecte ? element.titre : titreNotification(element.decision.message);
  const i = estCollecte ? null : issue(element, maintenant);
  const detail = estCollecte ? element.detail : element.detail ?? i?.phrase ?? '';
  const contenu = (
    <>
      <View style={styles.ligneHaut}>
        <PointEtat etat={estCollecte ? 'neutre' : etatAlerte(element)} />
        <Surtitre>{jourAlerte(heure, maintenant)}</Surtitre>
        <Text style={styles.heureLigne}>{heureLocale(heure)}</Text>
      </View>
      <View style={styles.ligneCorps}>
        <View style={styles.flex}>
          <Text style={styles.titreLigne}>{titre}</Text>
          {detail ? <Text style={[typo.texteSecondaire, styles.detail]}>{detail}</Text> : null}
        </View>
        {i?.courte ? <Text style={styles.issue}>{i.courte}</Text> : null}
      </View>
    </>
  );
  if (estCollecte) return <View style={styles.ligne}>{contenu}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={() => ouvrir(element.decision.id)} style={styles.ligne}>
      {contenu}
    </Pressable>
  );
}

export default function Alertes() {
  const { enAttente, version } = useAlertes();
  const { donnees, chargement, rafraichir } = useDonnees(() => api().alertes(7));
  const [maintenant, setMaintenant] = useState(() => new Date());

  useEffect(() => {
    setMaintenant(new Date());
    if (version > 0) void rafraichir();
  }, [version, rafraichir]);

  const elements = donnees ?? [];
  const passees = new Map(elements.flatMap((e) => ('decision' in e ? [[e.decision.id, e] as const] : [])));
  // La liste du serveur fait foi quand l'écoute n'a pas encore tourné.
  const attente: Decision[] =
    enAttente.length > 0
      ? enAttente
      : elements.flatMap((e) => ('decision' in e && e.reponse === null && issue(e, maintenant).courte === '' ? [e.decision] : []));
  const premiere = attente[0];
  // La carte montre l'alerte en attente la plus récente ; les autres restent dans la liste, sans boutons.
  const semaine = elements.filter((e) => !('decision' in e) || e.decision.id !== premiere?.id);

  return (
    <Ecran avecOnglets defilant>
      <Surtitre>{surtitreAlertes(attente.length)}</Surtitre>
      <TitreEcran style={styles.titre}>{t.titre}</TitreEcran>

      {premiere ? <CarteEnAttente decision={premiere} passee={passees.get(premiere.id)} onRepondue={rafraichir} /> : null}

      {chargement && !donnees ? (
        <View style={{ marginTop: 28, gap: 16 }}>
          {[0, 1, 2].map((i) => (
            <Squelette key={i} largeur="100%" hauteur={64} />
          ))}
        </View>
      ) : null}

      {donnees && semaine.length > 0 ? (
        <>
          <Surtitre style={styles.surtitreSemaine}>{t.surtitreSemaine}</Surtitre>
          {semaine.map((e) => (
            <LigneAlerte key={'type' in e ? e.id : e.decision.id} element={e} maintenant={maintenant} />
          ))}
        </>
      ) : null}

      {donnees && semaine.length === 0 && !premiere ? (
        <View style={styles.vide}>
          <Anneau taille={96} couleurs={ANNEAU_ETEINT} />
          <Text style={styles.texteVide}>{t.vide}</Text>
        </View>
      ) : null}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  titre: { marginTop: 8 },
  carte: {
    marginTop: 24,
    backgroundColor: couleurs.surface,
    borderRadius: espaces.rayonCarte,
    padding: espaces.margeCarte,
  },
  carteHaut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heureCarte: { fontFamily: polices.barlowMoyen, fontSize: 15, color: couleurs.texteSecondaire, fontVariant: ['tabular-nums'] },
  titreCarte: { marginTop: 14 },
  corps: { marginTop: 4, color: couleurs.texteSecondaire },
  grille: { flexDirection: 'row', gap: 6, marginTop: 16 },
  surtitreSemaine: { marginTop: 32, marginBottom: 4 },
  ligne: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: couleurs.filet },
  ligneHaut: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heureLigne: { fontFamily: polices.barlowMoyen, fontSize: 13, color: couleurs.texteSecondaire, fontVariant: ['tabular-nums'] },
  ligneCorps: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 8 },
  titreLigne: { fontFamily: polices.figtreeDemiGras, fontSize: 16, lineHeight: 21, color: couleurs.texte },
  detail: { marginTop: 2, fontSize: 14, lineHeight: 19 },
  issue: { fontFamily: polices.figtree, fontSize: 13, color: couleurs.texteSecondaire, marginTop: 2 },
  vide: { marginTop: 48, alignItems: 'center', gap: 16 },
  texteVide: { fontFamily: polices.figtree, fontSize: 15, color: couleurs.texteSecondaire },
});
