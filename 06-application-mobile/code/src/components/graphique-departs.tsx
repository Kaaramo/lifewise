/**
 * Graphique « Heure de départ » de la réponse de LIFEWISE (SPEC §5.9) : une ligne par jour, rail filet, repère
 * vertical à l'heure habituelle, point de la couleur de l'issue, heure à droite. L'axe couvre 25 minutes, du repère
 * moins 10 minutes au repère plus 15 (8:20 à 8:45 pour un repère à 8:30).
 */
import { StyleSheet, Text, View } from 'react-native';

import type { EtatObjet } from '@/lib/contrat/schemas';
import { minutesDuJour } from '@/lib/heures';
import { textes } from '@/textes';
import { couleurs, espaces, polices } from '@/theme';

import { couleurEtat } from './pastille-etat';
import { Surtitre, enCapitales } from './surtitre';

export const AVANT_REPERE = 10;
export const ETENDUE = 25;

/** Position d'une heure sur l'axe, bornée entre 0 et 1. */
export function positionPoint(heure: string, repere: string): number {
  const m = minutesDuJour(heure);
  const r = minutesDuJour(repere);
  if (m === null || r === null) return 0;
  return Math.min(1, Math.max(0, (m - (r - AVANT_REPERE)) / ETENDUE));
}

interface Props {
  serie: { jour: string; heure: string; etat: EtatObjet }[];
  repere?: string;
}

export function GraphiqueDeparts({ serie, repere = '8:30' }: Props) {
  const posRepere = positionPoint(repere, repere);
  return (
    <View style={styles.carte}>
      <View style={styles.entete}>
        <Surtitre>{textes.demander.surtitreGraphique}</Surtitre>
        <Text style={styles.repere}>{textes.demander.repere(repere.replace(/^0/, ''))}</Text>
      </View>
      {serie.map((s) => (
        <View
          key={`${s.jour}-${s.heure}`}
          style={styles.ligne}
          accessible
          accessibilityLabel={`${s.jour} ${s.heure}`}
        >
          <Text style={styles.jour}>{enCapitales(s.jour)}</Text>
          <View style={styles.axe}>
            <View style={styles.rail} />
            <View style={[styles.marque, { left: `${posRepere * 100}%` }]} />
            <View
              style={[
                styles.point,
                { left: `${positionPoint(s.heure, repere) * 100}%`, backgroundColor: couleurEtat[s.etat] },
              ]}
            />
          </View>
          <Text style={styles.heure}>{s.heure}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    marginTop: 20,
    backgroundColor: couleurs.surface,
    borderRadius: espaces.rayonCarte,
    padding: espaces.margeCarte,
    gap: 4,
  },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  repere: { fontFamily: polices.barlowMoyen, fontSize: 13, color: couleurs.texteSecondaire },
  ligne: { height: 26, flexDirection: 'row', alignItems: 'center', gap: 12 },
  jour: { width: 30, fontFamily: polices.barlowCondense, fontSize: 12, letterSpacing: 1.7, color: couleurs.texteSecondaire },
  axe: { flex: 1, height: 18, justifyContent: 'center' },
  rail: { height: 1, backgroundColor: couleurs.filet },
  marque: { position: 'absolute', width: 1, height: 18, backgroundColor: couleurs.inactif },
  point: { position: 'absolute', width: 12, height: 12, borderRadius: 6, marginLeft: -6 },
  heure: { width: 40, textAlign: 'right', fontFamily: polices.barlowMoyen, fontSize: 15, color: couleurs.texte, fontVariant: ['tabular-nums'] },
});
