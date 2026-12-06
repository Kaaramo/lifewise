import { CODE_REFUSE_DEMO, creerApiDemo } from '@/lib/api/demo';
import {
  alertePasseeSchema,
  analyseVisionSchema,
  etatServeurSchema,
  historiqueSchema,
  reglagesSchema,
  reponseQuestionSchema,
} from '@/lib/contrat/schemas';
import { construireReponseDemo } from '../outils-test/utilitaires';

const demo = creerApiDemo({ latence: 0 });

test('démo : scénario pilote', async () => {
  const e = await demo.etat();
  expect(e.decision_du_jour?.missing_objects).toEqual(['wallet']);
});

test('démo : toutes les données passent leur schéma', async () => {
  expect(etatServeurSchema.safeParse(await demo.etat()).success).toBe(true);
  expect(historiqueSchema.safeParse(await demo.historique(7)).success).toBe(true);
  expect(reglagesSchema.safeParse(await demo.reglages()).success).toBe(true);
  expect(reponseQuestionSchema.safeParse(await demo.question('Et le lundi ?')).success).toBe(true);
  expect(analyseVisionSchema.safeParse(await demo.analyser('f', 'yolo-world')).success).toBe(true);
  const alertes = await demo.alertes(7);
  expect(alertePasseeSchema.safeParse(alertes[0]).success).toBe(true);
});

test('démo : code refusé', async () => {
  await expect(demo.relier(CODE_REFUSE_DEMO, 'utilisateur')).rejects.toMatchObject({ code: 'code_refuse' });
});

test('démo : « Je l\'ai » ferme l\'alerte et passe l\'objet à Vu', async () => {
  const d = creerApiDemo({ latence: 0 });
  const [decision] = await d.alertesEnAttente();
  await d.repondre(construireReponseDemo(decision, 'confirm'));
  expect(await d.alertesEnAttente()).toEqual([]);
  const e = await d.etat();
  expect(e.observations.find((o) => o.label === 'wallet')?.etat).toBe('vu');
});

test('démo : la pause change la collecte', async () => {
  const d = creerApiDemo({ latence: 0 });
  await d.modifierReglages({ pause_jusqua: new Date(Date.now() + 3_600_000).toISOString() });
  expect((await d.etat()).collecte).toBe('pause');
  await d.modifierReglages({ pause_jusqua: null, collecte_active: false });
  expect((await d.etat()).collecte).toBe('arretee');
});
