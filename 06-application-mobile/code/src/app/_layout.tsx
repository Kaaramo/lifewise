/** Pile racine : polices de la charte chargées avant de masquer l'écran de démarrage (SPEC §5.0, §15). */
import { Barlow_500Medium, Barlow_600SemiBold } from '@expo-google-fonts/barlow';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import {
  Figtree_300Light,
  Figtree_400Regular,
  Figtree_600SemiBold,
  Figtree_700Bold,
} from '@expo-google-fonts/figtree';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ToastHote } from '@/components/toast';
import { couleurs } from '@/theme';

SplashScreen.preventAutoHideAsync();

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

  useEffect(() => {
    if (chargees || erreur) SplashScreen.hideAsync();
  }, [chargees, erreur]);

  if (!chargees && !erreur) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: couleurs.fond } }} />
      <ToastHote />
    </>
  );
}
