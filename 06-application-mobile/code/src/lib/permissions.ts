/**
 * Permissions système demandées par l'application (SPEC §5.2, §8). L'agenda passe par `expo-calendar/legacy` : la
 * nouvelle API du SDK 58 lève une erreur dans Expo Go, qui est notre cible d'essai.
 */
import * as Calendar from 'expo-calendar/legacy';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

/** Demande l'accès à l'agenda ; un refus ou une erreur rend `false`, sans bloquer le parcours. */
export async function demanderAgenda(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const r = await Calendar.requestCalendarPermissionsAsync();
    return r.granted;
  } catch {
    return false;
  }
}

export async function demanderNotifications(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const actuel = await Notifications.getPermissionsAsync();
    if (actuel.granted) return true;
    if (!actuel.canAskAgain) return false;
    const r = await Notifications.requestPermissionsAsync();
    return r.granted;
  } catch {
    return false;
  }
}

export async function notificationsAutorisees(): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  try {
    return (await Notifications.getPermissionsAsync()).granted;
  } catch {
    return true;
  }
}

/** Ouvre les réglages système de l'application (« Les activer », SPEC §8). */
export function ouvrirReglagesSysteme(): void {
  void Linking.openSettings();
}
