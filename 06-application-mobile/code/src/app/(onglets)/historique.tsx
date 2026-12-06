/** Historique (SPEC §5.8) : sept derniers jours, départ habituel, événements groupés par jour. */
import { router } from 'expo-router';
import { Sparkle } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { MiniAnneau } from '@/components/mini-anneau';
import { couleurEtat } from '@/components/pastille-etat';
import { Squelette } from '@/components/squelette';
import { Surtitre } from '@/components/surtitre';
import { TitreEcran } from '@/components/titre-ecran';
import { api } from '@/lib/api';
import type { Historique as DonneesHistorique } from '@/lib/contrat/schemas';
import { dateDuJour, heureLocale, heureSynthese, jourCourt, jourLong, joursEnTexte, memeJour } from '@/lib/heures';
import { useDonnees } from '@/lib/use-donnees';
import { textes } from '@/textes';
import { couleurs, polices, typo } from '@/theme';

const t = textes.historique;
const DEPARTS_MIN_HABITUDE = 3;

interface Vue {
  historique: DonneesHistorique;
  habitudes: boolean;
}

function groupesParJour(evenements: DonneesHistorique['evenements'], maintenant: Date) {
  const groupes: { titre: string; evenements: DonneesHistorique['evenements'] }[] = [];
  for (const ev of [...evenements].sort((a, b) => b.heure.localeCompare(a.heure))) {
    const d = new Date(ev.heure);
    const titre = memeJour(d, maintenant) ? t.aujourdhui : jourLong(d);
    const dernier = groupes[groupes.length - 1];
    if (dernier?.titre === titre) dernier.evenements.push(ev);
    else groupes.push({ titre, evenements: [ev] });
  }
  return groupes;
}

export default function Historique() {
  const [jours, setJours] = useState(7);
  const { donnees, chargement, rafraichir } = useDonnees<Vue>(async () => {
    const [historique, reglages] = await Promise.all([api().historique(jours), api().reglages().catch(() => null)]);
    return { historique, habitudes: reglages?.consentements.habitudes ?? true };
  });

  // « Charger les jours précédents » : une semaine de plus, dans la limite de la conservation (côté serveur).
  useEffect(() => {
    if (jours > 7) void rafraichir();
  }, [jours, rafraichir]);
  const maintenant = new Date();

  const champ = (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push('/historique/demander')}
      style={({ pressed }) => [styles.champ, pressed && { opacity: 0.85 }]}
    >
      <Sparkle size={18} color={couleurs.texte} strokeWidth={1.75} />
      <Text style={styles.champTexte}>{t.demander}</Text>
    </Pressable>
  );

  const entete = (
    <>
      <Surtitre>{t.surtitre}</Surtitre>
      <TitreEcran style={styles.titre}>{t.titre}</TitreEcran>
      {champ}
    </>
  );

  if (!donnees) {
    return (
      <Ecran avecOnglets defilant>
        {entete}
        {chargement ? (
          <>
            <View style={styles.bande}>
              {Array.from({ length: 7 }, (_, i) => (
                <Squelette key={i} largeur={40} hauteur={88} rayon={20} />
              ))}
            </View>
            {[0, 1, 2].map((i) => (
              <Squelette key={i} largeur="100%" hauteur={56} style={{ marginTop: 16 }} />
            ))}
          </>
        ) : null}
      </Ecran>
    );
  }

  const { historique, habitudes } = donnees;
  const septJours = historique.jours.slice(-7);
  const departsConnus = historique.jours.filter((j) => j.depart).length;
  const groupes = groupesParJour(historique.evenements, maintenant);
  const vide = departsConnus === 0 && historique.evenements.length === 0;

  let habitude: string | null = null;
  if (!habitudes) habitude = t.activerHabitudes;
  else if (historique.habitude && departsConnus >= DEPARTS_MIN_HABITUDE) {
    habitude = t.habitude(heureSynthese(historique.habitude.heure), joursEnTexte(historique.habitude.jours, 'habitude'));
  }

  return (
    <Ecran avecOnglets defilant>
      {entete}

      <View style={styles.bande}>
        {septJours.map((j) => {
          const date = dateDuJour(j.date);
          const aujourdhui = memeJour(date, maintenant);
          return (
            <View
              key={j.date}
              style={styles.jour}
              accessible
              accessibilityLabel={`${jourLong(date)}, ${j.depart ?? t.aucun}`}
            >
              <Text style={[typo.surtitre, aujourdhui && { color: couleurs.texte }]}>{jourCourt(date)}</Text>
              <MiniAnneau couleur={j.etat ? couleurEtat[j.etat] : null} />
              <Text style={[styles.heureJour, !j.depart && styles.aucun]}>{j.depart ?? t.aucun}</Text>
            </View>
          );
        })}
      </View>

      {habitude ? <Text style={styles.habitude}>{habitude}</Text> : null}

      {vide ? <Text style={[typo.texte, styles.vide]}>{t.vide}</Text> : null}

      {groupes.map((g) => (
        <View key={g.titre} style={styles.groupe}>
          <Surtitre>{g.titre}</Surtitre>
          {g.evenements.map((ev) => (
            <View key={ev.id} style={styles.evenement}>
              <Text style={styles.heure}>{heureLocale(ev.heure)}</Text>
              <View style={styles.flex}>
                <Text style={styles.titreEvenement}>{ev.titre}</Text>
                {ev.detail ? <Text style={[typo.texteSecondaire, styles.detail]}>{ev.detail}</Text> : null}
              </View>
            </View>
          ))}
        </View>
      ))}

      {groupes.length > 0 ? (
        <Bouton genre="texte" libelle={t.chargerPlus} onPress={() => setJours((n) => n + 7)} style={styles.plus} />
      ) : null}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  titre: { marginTop: 8 },
  champ: {
    marginTop: 24,
    height: 48,
    borderRadius: 24,
    backgroundColor: couleurs.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
  },
  champTexte: { fontFamily: polices.figtree, fontSize: 15, color: couleurs.texteSecondaire },
  bande: { marginTop: 24, flexDirection: 'row', justifyContent: 'space-between' },
  jour: { alignItems: 'center', gap: 8, minWidth: 40 },
  heureJour: { fontFamily: polices.barlowMoyen, fontSize: 13, color: couleurs.texte, fontVariant: ['tabular-nums'] },
  aucun: { fontFamily: polices.figtree, color: couleurs.texteSecondaire },
  habitude: { marginTop: 24, fontFamily: polices.figtree, fontSize: 15, lineHeight: 21, color: couleurs.texteSecondaire },
  vide: { marginTop: 24, color: couleurs.texteSecondaire },
  groupe: { marginTop: 28 },
  evenement: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.filet,
  },
  heure: { width: 50, fontFamily: polices.barlowMoyen, fontSize: 17, color: couleurs.texte, fontVariant: ['tabular-nums'] },
  titreEvenement: { fontFamily: polices.figtreeDemiGras, fontSize: 16, lineHeight: 21, color: couleurs.texte },
  detail: { marginTop: 2, fontSize: 14, lineHeight: 19 },
  plus: { marginTop: 8, alignSelf: 'center' },
});
