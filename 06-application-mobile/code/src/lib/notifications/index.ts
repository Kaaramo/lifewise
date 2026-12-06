/**
 * Notifications locales (SPEC §5.5, §8) : catégorie `alerte_depart` à trois actions qui n'ouvrent pas l'application,
 * une seule notification par décision, réponse envoyée depuis la notification.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { actionSchema, decisionSchema, type Action, type Decision } from '../contrat/schemas';
import { heureLocale } from '../heures';
import { repondre } from '../reponses';
import { textes } from '../../textes';

export const CATEGORIE = 'alerte_depart';
export const CANAL = 'alertes_depart';
const CLE_NOTIFIEES = 'lifewise.decisions_notifiees';

export interface ContenuNotification {
  title: string;
  body: string;
  categoryIdentifier: typeof CATEGORIE;
  data: { decisionId: string };
}

/** « Pensez à vérifier votre portefeuille avant de partir. » → « Pensez à vérifier votre portefeuille ». */
export function titreNotification(message: string): string {
  return message
    .trim()
    .replace(/\.+$/, '')
    .replace(/\s+avant de partir$/i, '')
    .trim();
}

export function contenuNotification(d: Decision, rdv: { heure: string } | null): ContenuNotification {
  const t = textes.notification;
  const plusieurs = d.missing_objects.length > 1;
  const seulesCles = d.missing_objects.length === 1 && d.missing_objects[0] === 'keys';
  const champ = plusieurs ? t.plusieursObjets : seulesCles ? t.unObjetFeminin : t.unObjet;
  const heureRdv = rdv ? (/^\d{1,2}:\d{2}$/.test(rdv.heure) ? rdv.heure : heureLocale(rdv.heure)) : null;
  return {
    title: titreNotification(d.message),
    body: heureRdv ? `${t.rendezVous(heureRdv)} ${champ}` : champ,
    categoryIdentifier: CATEGORIE,
    data: { decisionId: d.id },
  };
}

/** Gestionnaire, canal Android et catégorie à trois actions. Appelé une fois au démarrage. */
export async function configurerNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: textes.notification.canal,
      importance: AndroidImportance.HIGH,
      sound: 'default',
    });
  }
  await enregistrerCategorie();
}

export async function enregistrerCategorie(): Promise<void> {
  const t = textes.notification;
  await Notifications.setNotificationCategoryAsync(CATEGORIE, [
    { identifier: 'remind_5min', buttonTitle: t.actionRappel, options: { opensAppToForeground: false } },
    { identifier: 'confirm', buttonTitle: t.actionConfirmer, options: { opensAppToForeground: false } },
    { identifier: 'ignore', buttonTitle: t.actionIgnorer, options: { opensAppToForeground: false } },
  ]);
}

type Notifiees = Record<string, { decision: Decision; notification: string | null }>;

async function lireNotifiees(): Promise<Notifiees> {
  try {
    return JSON.parse((await AsyncStorage.getItem(CLE_NOTIFIEES)) ?? '{}') as Notifiees;
  } catch {
    return {};
  }
}

export async function dejaNotifiee(decisionId: string): Promise<boolean> {
  return (await lireNotifiees())[decisionId] !== undefined;
}

/** Décision déjà notifiée, gardée pour répondre depuis la notification. */
export async function decisionNotifiee(decisionId: string): Promise<Decision | null> {
  const entree = (await lireNotifiees())[decisionId];
  if (!entree) return null;
  const r = decisionSchema.safeParse(entree.decision);
  return r.success ? r.data : null;
}

/** Présente l'alerte une seule fois par `decision.id`. Renvoie vrai si une notification est partie. */
export async function presenterAlerte(d: Decision, rdv: { heure: string } | null): Promise<boolean> {
  const notifiees = await lireNotifiees();
  if (notifiees[d.id]) return false;
  // Mémorisée avant l'envoi : deux passages rapprochés de l'écoute ne doublent jamais la notification.
  notifiees[d.id] = { decision: d, notification: null };
  await AsyncStorage.setItem(CLE_NOTIFIEES, JSON.stringify(notifiees));
  if (Platform.OS === 'web') return true;
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: { ...contenuNotification(d, rdv), sound: 'default' },
      trigger: Platform.OS === 'android' ? { channelId: CANAL } : null,
    });
    const apres = await lireNotifiees();
    apres[d.id] = { decision: d, notification: id };
    await AsyncStorage.setItem(CLE_NOTIFIEES, JSON.stringify(apres));
  } catch {
    // Permission refusée : l'alerte reste visible dans l'application (accueil, onglet Alertes).
  }
  return true;
}

/** Retire la notification affichée d'une décision répondue (SPEC §10.2, étape 5). */
export async function retirerNotification(decisionId: string): Promise<void> {
  const entree = (await lireNotifiees())[decisionId];
  if (!entree?.notification || Platform.OS === 'web') return;
  try {
    await Notifications.dismissNotificationAsync(entree.notification);
  } catch {
    // Déjà retirée par le système.
  }
}

const CLE_REPRISE = 'lifewise.notification_reprise';

/** Notification silencieuse « La caméra a repris. » à la fin de la pause (SPEC §5.11). Remplace la précédente. */
export async function programmerReprise(fin: Date): Promise<void> {
  await annulerReprise();
  if (Platform.OS === 'web' || fin.getTime() <= Date.now()) return;
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: textes.notification.reprise, sound: false },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fin,
        ...(Platform.OS === 'android' ? { channelId: CANAL } : {}),
      },
    });
    await AsyncStorage.setItem(CLE_REPRISE, id);
  } catch {
    // Sans permission, la reprise reste visible sur l'accueil.
  }
}

export async function annulerReprise(): Promise<void> {
  const id = await AsyncStorage.getItem(CLE_REPRISE);
  if (!id) return;
  await AsyncStorage.removeItem(CLE_REPRISE);
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // Déjà partie.
  }
}

export type IssueReponseNotification =
  | { genre: 'action'; decisionId: string; action: Action }
  | { genre: 'ouvrir'; decisionId: string }
  | { genre: 'ignoree' };

/** Lit une interaction avec une notification : une action du contrat, ou un appui sur le corps. */
export function lireReponseNotification(r: Notifications.NotificationResponse): IssueReponseNotification {
  const data = r.notification.request.content.data as { decisionId?: unknown } | undefined;
  const decisionId = typeof data?.decisionId === 'string' ? data.decisionId : null;
  if (!decisionId) return { genre: 'ignoree' };
  const action = actionSchema.safeParse(r.actionIdentifier);
  if (action.success) return { genre: 'action', decisionId, action: action.data };
  if (r.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) return { genre: 'ouvrir', decisionId };
  return { genre: 'ignoree' };
}

/** Traite l'interaction ; `ouvrir` reçoit l'identifiant quand l'utilisateur touche le corps de la notification. */
export async function traiterReponseNotification(
  r: Notifications.NotificationResponse,
  ouvrir: (decisionId: string) => void,
): Promise<void> {
  const issue = lireReponseNotification(r);
  if (issue.genre === 'ouvrir') {
    ouvrir(issue.decisionId);
    return;
  }
  if (issue.genre !== 'action') return;
  const decision = await decisionNotifiee(issue.decisionId);
  if (!decision) return;
  await repondre(decision, issue.action);
  await retirerNotification(issue.decisionId);
}
