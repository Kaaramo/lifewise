/**
 * Pile racine (SPEC §15) : polices de la charte chargées avant de masquer l'écran de démarrage, catégorie de
 * notification, renvoi des réponses en file, réponses données depuis une notification.
 */
import { Barlow_500Medium, Barlow_600SemiBold } from '@expo-google-fonts/barlow';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import {
  Figtree_300Light,
  Figtree_400Regular,
  Figtree_600SemiBold,
  Figtree_700Bold,
} from '@expo-google-fonts/figtree';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { afficherToast, ToastHote } from '@/components/toast';
import { surLiaisonPerdue } from '@/lib/api';
import { configurerNotifications, retirerNotification, traiterReponseNotification } from '@/lib/notifications';
import { demarrerRenvoi, surReponse } from '@/lib/reponses';
import { lireEtatLocal } from '@/lib/stockage';
import { textes } from '@/textes';
import { couleurs } from '@/theme';

SplashScreen.preventAutoHideAsync();

/** Appui sur le corps d'une notification : le détail, avec les onglets en dessous (SPEC §7). */
function ouvrirAlerte(decisionId: string): void {
  router.navigate('/(onglets)/accueil');
  router.push({ pathname: '/alertes/[id]', params: { id: decisionId } });
}

export default function RacineLayout() {
  const [chargees, erreur] = useFonts({
    Figtree_300Light,
    Figtree_400Regular,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Barlow_500Medium,
    Barlow_600SemiBold,
    BarlowCondensed_700Bold,
  });
  const pret = chargees || Boolean(erreur);

  useEffect(() => {
    if (pret) SplashScreen.hideAsync();
  }, [pret]);

  // Jeton refusé (401) : retour à la liaison, avec le rôle du téléphone (SPEC §7).
  useEffect(
    () =>
      surLiaisonPerdue(() => {
        afficherToast(textes.commun.jetonRefuse);
        void lireEtatLocal().then((e) => router.replace(e.role === 'camera' ? '/relier?role=camera' : '/relier'));
      }),
    [],
  );

  useEffect(() => {
    const arretRenvoi = demarrerRenvoi();
    const arretRetrait = surReponse((decisionId) => void retirerNotification(decisionId));
    if (Platform.OS === 'web') {
      return () => {
        arretRenvoi();
        arretRetrait();
      };
    }
    void configurerNotifications();
    const abonnement = Notifications.addNotificationResponseReceivedListener((r) => {
      void traiterReponseNotification(r, ouvrirAlerte);
    });
    return () => {
      abonnement.remove();
      arretRenvoi();
      arretRetrait();
    };
  }, []);

  // Lancement à froid depuis une notification : traitée une fois la pile montée.
  useEffect(() => {
    if (!pret || Platform.OS === 'web') return;
    void Notifications.getLastNotificationResponseAsync().then((r) => {
      if (!r) return;
      void Notifications.clearLastNotificationResponseAsync();
      setTimeout(() => void traiterReponseNotification(r, ouvrirAlerte), 0);
    });
  }, [pret]);

  if (!pret) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: couleurs.fond } }} />
      <ToastHote />
    </>
  );
}
