/** Onglets du rôle utilisateur (SPEC §4.5) ; l'écoute des alertes tourne tant qu'ils sont montés (SPEC §10.3). */
import { Tabs } from 'expo-router/js-tabs';
import { useEffect } from 'react';

import { BarreOnglets } from '@/components/barre-onglets';
import { demarrerEcoute } from '@/lib/alertes/ecoute';
import { envoyerConsentements } from '@/lib/liaison';
import { couleurs } from '@/theme';

export default function OngletsLayout() {
  useEffect(() => {
    void envoyerConsentements();
    return demarrerEcoute();
  }, []);

  return (
    <Tabs
      tabBar={(props) => <BarreOnglets {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: couleurs.fond } }}
    >
      <Tabs.Screen name="accueil" />
      <Tabs.Screen name="alertes" />
      <Tabs.Screen name="vision" />
      <Tabs.Screen name="historique" />
      <Tabs.Screen name="reglages" />
    </Tabs>
  );
}
