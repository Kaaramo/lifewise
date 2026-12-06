import { fixtures } from '@/lib/contrat/fixtures';
import {
  adresseServeurSchema,
  codeLiaisonSchema,
  decisionSchema,
  imageCaptureeSchema,
  questionSchema,
  reponseQuestionSchema,
  reponseUtilisateurSchema,
} from '@/lib/contrat/schemas';

test('la décision du contrat est valide', () => expect(decisionSchema.safeParse(fixtures.decision).success).toBe(true));

test('alerte sans objet refusée', () =>
  expect(decisionSchema.safeParse({ ...fixtures.decision, missing_objects: [] }).success).toBe(false));

test('données insuffisantes avec alerte refusées', () =>
  expect(decisionSchema.safeParse({ ...fixtures.decision, status: 'insufficient_data' }).success).toBe(false));

test('données insuffisantes sans alerte acceptées', () =>
  expect(
    decisionSchema.safeParse({ ...fixtures.decision, status: 'insufficient_data', alert: false, missing_objects: [] })
      .success,
  ).toBe(true));

test('champ inconnu refusé', () =>
  expect(decisionSchema.safeParse({ ...fixtures.decision, inattendu: 1 }).success).toBe(false));

test('label inconnu refusé', () =>
  expect(decisionSchema.safeParse({ ...fixtures.decision, missing_objects: ['badge'] }).success).toBe(false));

test('confirm accepté', () =>
  expect(reponseUtilisateurSchema.safeParse({ ...fixtures.reponse, action: 'confirm' }).success).toBe(true));

test('action hors contrat refusée', () =>
  expect(reponseUtilisateurSchema.safeParse({ ...fixtures.reponse, action: 'remind_in_5_minutes' }).success).toBe(
    false,
  ));

test('code de 5 chiffres refusé', () => expect(codeLiaisonSchema.safeParse({ code: '48291' }).success).toBe(false));
test('code de 6 chiffres accepté', () => expect(codeLiaisonSchema.safeParse({ code: '482913' }).success).toBe(true));

test('adresse sans schéma refusée', () =>
  expect(adresseServeurSchema.safeParse({ adresse: '192.168.0' }).success).toBe(false));
test('adresse complète acceptée', () =>
  expect(adresseServeurSchema.safeParse({ adresse: 'http://192.168.0.31:8000' }).success).toBe(true));

test('image du téléphone', () => expect(imageCaptureeSchema.safeParse(fixtures.imageTelephone).success).toBe(true));

test('question de 3 à 300 caractères', () => {
  expect(questionSchema.safeParse({ question: 'Ok' }).success).toBe(false);
  expect(questionSchema.safeParse({ question: 'Et le lundi ?' }).success).toBe(true);
  expect(questionSchema.safeParse({ question: 'a'.repeat(301) }).success).toBe(false);
});

test('réponse à une question : suggestions par défaut', () => {
  const r = reponseQuestionSchema.parse({ synthese: 'Cinq départs.', certitude: 'sure', raison_certitude: 'tout est vu.' });
  expect(r.suggestions).toEqual([]);
});
