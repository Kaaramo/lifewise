import { fixtures } from '@/lib/contrat/fixtures';
import { contenuNotification, lireReponseNotification, titreNotification } from '@/lib/notifications';

jest.mock('expo-notifications', () => ({
  DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT',
}));

test('texte de notification', () =>
  expect(contenuNotification(fixtures.decision, { heure: '10:00' })).toMatchObject({
    title: 'Pensez à vérifier votre portefeuille',
    body: "Rendez-vous à 10:00. Il n'apparaît pas dans le champ de la caméra.",
    categoryIdentifier: 'alerte_depart',
    data: { decisionId: 'msg_decision' },
  }));

test('plusieurs objets', () =>
  expect(contenuNotification({ ...fixtures.decision, missing_objects: ['wallet', 'keys'] }, null).body).toBe(
    "Ils n'apparaissent pas dans le champ de la caméra.",
  ));

test('les clés : accord au féminin pluriel', () =>
  expect(contenuNotification({ ...fixtures.decision, missing_objects: ['keys'] }, null).body).toBe(
    "Elles n'apparaissent pas dans le champ de la caméra.",
  ));

test('titre sans point final ni « avant de partir »', () => {
  expect(titreNotification('Pensez à vérifier vos clés avant de partir.')).toBe('Pensez à vérifier vos clés');
  expect(titreNotification('Pensez à vérifier vos clés.')).toBe('Pensez à vérifier vos clés');
});

function reponse(actionIdentifier: string, data: Record<string, unknown> = { decisionId: 'msg_decision' }) {
  return { actionIdentifier, notification: { request: { content: { data } } } } as never;
}

test('action du contrat', () =>
  expect(lireReponseNotification(reponse('confirm'))).toEqual({ genre: 'action', decisionId: 'msg_decision', action: 'confirm' }));

test('appui sur le corps', () =>
  expect(lireReponseNotification(reponse('expo.modules.notifications.actions.DEFAULT'))).toEqual({
    genre: 'ouvrir',
    decisionId: 'msg_decision',
  }));

test('action inconnue ignorée', () => expect(lireReponseNotification(reponse('remind_in_5_minutes')).genre).toBe('ignoree'));
