/**
 * Messages d'exemple, repris de `docs/contrat-interface.md` (exemples du contrat, scénario du portefeuille) et
 * complétés pour les formes propres à l'application. Servent aux tests et au mode démo.
 */
import type { Decision, ImageCapturee, ReponseUtilisateur } from './schemas';

const decision: Decision = {
  schema_version: '0.1.0',
  id: 'msg_decision',
  type: 'decision.created',
  timestamp: '2026-12-07T07:31:08Z',
  source: 'backend',
  event_id: 'evt_0042',
  context_id: 'msg_contexte',
  observation_ids: ['msg_objets_vus'],
  status: 'evaluated',
  alert: true,
  missing_objects: ['wallet'],
  message: 'Pensez à vérifier votre portefeuille avant de partir.',
  justification:
    "La porte est ouverte, un mouvement est détecté, le portefeuille attendu n'est pas détecté sur l'image exploitable et un rendez-vous est prévu à 10:00.",
};

const reponse: ReponseUtilisateur = {
  schema_version: '0.1.0',
  id: 'msg_reponse',
  type: 'user.response',
  timestamp: '2026-12-07T07:31:10Z',
  source: 'mobile',
  event_id: 'evt_0042',
  decision_id: 'msg_decision',
  action: 'remind_5min',
};

const imageTelephone: ImageCapturee = {
  schema_version: '0.1.0',
  id: 'msg_image_brute',
  type: 'image.captured',
  timestamp: '2026-12-07T07:31:05Z',
  source: 'phone',
  event_id: 'evt_0042',
  image_id: 'img_0042_raw',
  image_path: 'phone/img_0042_raw.jpg',
  captured_at: '2026-12-07T07:31:05Z',
  content_type: 'image/jpeg',
  width: 1280,
  height: 960,
};

export const fixtures = { decision, reponse, imageTelephone };
