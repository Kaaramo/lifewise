/** Bienvenue et rôle du téléphone (SPEC §5.1). */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { Surtitre } from '@/components/surtitre';
import { Symbole } from '@/components/symbole';
import { TitreEcran } from '@/components/titre-ecran';
import { enregistrerRole, type Role } from '@/lib/stockage';
import { textes } from '@/textes';
import { couleurs, polices, typo } from '@/theme';

const t = textes.bienvenue;

const ROLES: { cle: Role; nom: string; sous: string }[] = [
  { cle: 'utilisateur', nom: t.roleUtilisateur, sous: t.roleUtilisateurSous },
  { cle: 'camera', nom: t.roleCamera, sous: t.roleCameraSous },
];

function CarteRole({ nom, sous, choisi, onPress }: { nom: string; sous: string; choisi: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={nom}
      accessibilityHint={sous}
      accessibilityState={{ checked: choisi }}
      onPress={onPress}
      style={[styles.carte, choisi && styles.carteChoisie]}
    >
      <View style={styles.carteTexte}>
        <Text style={styles.nom}>{nom}</Text>
        <Text style={[typo.texteSecondaire, styles.sous]}>{sous}</Text>
      </View>
      <View style={[styles.radio, choisi && styles.radioChoisi]}>
        {choisi ? <View style={styles.radioPlein} /> : null}
      </View>
    </Pressable>
  );
}

export default function Bienvenue() {
  const [role, setRole] = useState<Role>('utilisateur');
  const [envoi, setEnvoi] = useState(false);

  async function continuer() {
    setEnvoi(true);
    try {
      await enregistrerRole(role);
      if (role === 'camera') router.push('/relier?role=camera');
      else router.push('/consentement');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Ecran defilant haut={0} pied={<Bouton libelle={t.continuer} onPress={continuer} chargement={envoi} />}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.embleme}>
        <View style={[styles.cercle, { width: 292, height: 292, borderRadius: 146 }]} />
        <View style={[styles.cercle, { width: 236, height: 236, borderRadius: 118 }]} />
        <Symbole taille={152} />
      </Animated.View>
      <TitreEcran>{t.titre}</TitreEcran>
      <Text style={[typo.texte, styles.texte]}>{t.texte}</Text>
      <Surtitre style={styles.surtitre}>{t.surtitreRole}</Surtitre>
      <View accessibilityRole="radiogroup" style={styles.roles}>
        {ROLES.map((r) => (
          <CarteRole key={r.cle} nom={r.nom} sous={r.sous} choisi={role === r.cle} onPress={() => setRole(r.cle)} />
        ))}
      </View>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  embleme: { height: 312, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  cercle: { position: 'absolute', borderWidth: 1, borderColor: couleurs.surface },
  texte: { marginTop: 14, color: couleurs.texteSecondaire },
  surtitre: { marginTop: 32, marginBottom: 12 },
  roles: { gap: 8 },
  carte: {
    minHeight: 72,
    borderRadius: 16,
    backgroundColor: couleurs.surface,
    borderWidth: 1.5,
    borderColor: couleurs.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  carteChoisie: { borderColor: couleurs.texte },
  carteTexte: { flex: 1, gap: 2 },
  nom: { fontFamily: polices.figtreeDemiGras, fontSize: 17, lineHeight: 22, color: couleurs.texte },
  sous: { fontSize: 14, lineHeight: 19 },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: couleurs.inactif,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioChoisi: { borderColor: couleurs.texte },
  radioPlein: { width: 12, height: 12, borderRadius: 6, backgroundColor: couleurs.texte },
});
