/**
 * Schémas Zod des messages échangés avec le serveur local (SPEC §9) et des formes de données propres à l'application.
 * Un message qui ne passe pas son schéma n'est jamais affiché : il est ignoré et l'écran garde son état précédent.
 */
import { z } from 'zod';

export const labelSchema = z.enum(['phone', 'keys', 'wallet']);
/** `confirm` est à ajouter au contrat (SPEC §10.4). */
export const actionSchema = z.enum(['remind_5min', 'confirm', 'ignore']);

const base = {
  schema_version: z.literal('0.1.0'),
  id: z.string().min(1),
  timestamp: z.iso.datetime({ error: 'Date invalide : le format attendu est ISO 8601 en UTC' }),
};

export const decisionSchema = z
  .strictObject({
    ...base,
    type: z.literal('decision.created'),
    source: z.literal('backend'),
    event_id: z.string().min(1),
    context_id: z.string().min(1),
    observation_ids: z.array(z.string().min(1)),
    status: z.enum(['evaluated', 'insufficient_data']),
    alert: z.boolean(),
    missing_objects: z.array(labelSchema),
    message: z.string().min(1, { error: "Le message de l'alerte est vide" }),
    justification: z.string().min(1),
  })
  .refine((d) => (d.alert ? d.missing_objects.length > 0 : d.missing_objects.length === 0), {
    error: 'Une alerte doit citer au moins un objet, une non-alerte aucun',
    path: ['missing_objects'],
  })
  .refine((d) => d.status === 'evaluated' || !d.alert, {
    error: "Des données insuffisantes ne peuvent pas produire d'alerte",
    path: ['alert'],
  });

export const reponseUtilisateurSchema = z
  .strictObject({
    ...base,
    type: z.literal('user.response'),
    source: z.literal('mobile'),
    event_id: z.string().min(1),
    decision_id: z.string().min(1),
    action: actionSchema,
  });

export const imageCaptureeSchema = z
  .strictObject({
    ...base,
    type: z.literal('image.captured'),
    source: z.literal('phone'),
    event_id: z.string().min(1),
    image_id: z.string().min(1),
    image_path: z.string().min(1),
    captured_at: z.iso.datetime(),
    content_type: z.enum(['image/jpeg', 'image/png']),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  });

export const codeLiaisonSchema = z.object({
  code: z.string().regex(/^\d{6}$/, { error: 'Le code compte exactement 6 chiffres' }),
});

export const adresseServeurSchema = z.object({
  adresse: z.string().regex(/^https?:\/\/[\w.-]+(:\d{2,5})?$/, { error: 'Adresse invalide. Exemple : http://192.168.1.24:8000' }),
});

export const questionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, { error: "Posez une question d'au moins 3 caractères" })
    .max(300, { error: '300 caractères au plus' }),
});

export const etatObjetSchema = z.enum(['vu', 'a_verifier', 'non_repere']);

export const reponseQuestionSchema = z.object({
  synthese: z.string().min(1),
  detail: z.string().optional(),
  certitude: z.enum(['sure', 'moyenne', 'faible']),
  raison_certitude: z.string().min(1),
  serie: z
    .array(
      z.object({
        jour: z.string(),
        heure: z.string().regex(/^\d{1,2}:\d{2}$/),
        etat: etatObjetSchema,
      }),
    )
    .optional(),
  suggestions: z.array(z.string()).max(3).default([]),
});

export const modeleVisionSchema = z.enum(['yolo-world', 'moondream2', 'llava-7b']);

export const analyseVisionSchema = z.object({
  modele: modeleVisionSchema,
  duree_ms: z.number().nonnegative(),
  objets: z.array(
    z.object({
      label: labelSchema,
      confidence: z.number().min(0).max(1).optional(),
      cadre: z
        .object({
          x: z.number().min(0).max(1),
          y: z.number().min(0).max(1),
          l: z.number().min(0).max(1),
          h: z.number().min(0).max(1),
        })
        .optional(),
    }),
  ),
  description: z.string().optional(),
  seuil: z.number().min(0).max(1),
});

/* ------------------------------------------------------------------------------------------------------------ */
/* Formes propres à l'application (plan, tâche 2) : réponses des routes /etat, /settings, /alerts et /history.     */
/* ------------------------------------------------------------------------------------------------------------ */

const heureHHMM = z.string().regex(/^\d{1,2}:\d{2}$/);

export const rendezVousSchema = z.object({
  titre: z.string().min(1),
  /** ISO 8601 en UTC. */
  heure: z.iso.datetime(),
});

export const etatServeurSchema = z.object({
  collecte: z.enum(['active', 'pause', 'arretee']),
  pause_jusqua: z.iso.datetime().nullable(),
  objets_suivis: z.array(labelSchema),
  decision_du_jour: decisionSchema.nullable(),
  observations: z.array(z.object({ label: labelSchema, etat: etatObjetSchema })),
  rendez_vous: rendezVousSchema.nullable(),
});

export const consentementsSchema = z.object({
  camera: z.boolean(),
  capteurs: z.boolean(),
  agenda: z.boolean(),
  habitudes: z.boolean(),
  horodatage: z.iso.datetime(),
});

export const conservationSchema = z.enum(['jamais', '24h', '7j']);
export const frequenceSchema = z.enum(['chaque_depart', 'si_rendez_vous']);

export const plageSchema = z.object({
  debut: heureHHMM,
  fin: heureHHMM,
  /** 0 = dimanche … 6 = samedi. */
  jours: z.array(z.number().int().min(0).max(6)),
});

export const reglagesSchema = z.object({
  consentements: consentementsSchema,
  conservation: conservationSchema,
  objets: z.array(labelSchema),
  plage: plageSchema,
  frequence: frequenceSchema,
  collecte_active: z.boolean(),
  pause_jusqua: z.iso.datetime().nullable(),
});

export const alertePasseeSchema = z.object({
  decision: decisionSchema,
  reponse: actionSchema.nullable(),
  repondue_a: z.iso.datetime().nullable(),
  /** État de chaque objet suivi au moment du départ : nourrit la frise du détail (SPEC §5.7). */
  observations: z.array(z.object({ label: labelSchema, etat: etatObjetSchema })).optional(),
  /** Rendez-vous lié à l'alerte, s'il existe : troisième étape de la frise. */
  rendez_vous: rendezVousSchema.nullable().optional(),
  /** Phrase propre à cette alerte (« La caméra hésitait entre les clés et un badge. »), sinon la phrase d'issue. */
  detail: z.string().optional(),
});

/** Ligne « La caméra a repris » de la liste des alertes (SPEC §5.6, événement de collecte). */
export const evenementCollecteSchema = z.object({
  type: z.literal('collecte'),
  id: z.string().min(1),
  heure: z.iso.datetime(),
  titre: z.string().min(1),
  detail: z.string(),
});

export const historiqueSchema = z.object({
  jours: z.array(
    z.object({
      date: z.string(),
      depart: heureHHMM.nullable(),
      etat: etatObjetSchema.nullable(),
    }),
  ),
  /** Départ habituel calculé par le serveur ; masqué sous trois départs connus. */
  habitude: z.object({ heure: heureHHMM, jours: z.array(z.number().int().min(0).max(6)) }).nullable(),
  evenements: z.array(
    z.object({
      id: z.string().min(1),
      /** ISO 8601 en UTC. */
      heure: z.iso.datetime(),
      titre: z.string().min(1),
      detail: z.string(),
      etat: z.union([etatObjetSchema, z.literal('neutre')]),
    }),
  ),
});

export const reponseLiaisonSchema = z.object({
  jeton: z.string().min(1),
  nom_boitier: z.string().min(1),
});

export const reponseImageSchema = z.object({
  personne: z.number().min(0).max(1).optional(),
  /** Cadre normalisé de la personne, pour l'afficher sur l'aperçu (maquette 13) ; proposé aux équipes. */
  cadre_personne: z
    .object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1), l: z.number().min(0).max(1), h: z.number().min(0).max(1) })
    .optional(),
  porte_ouverte: z.boolean().optional(),
});

export type Label = z.infer<typeof labelSchema>;
export type Action = z.infer<typeof actionSchema>;
export type EtatObjet = z.infer<typeof etatObjetSchema>;
export type Decision = z.infer<typeof decisionSchema>;
export type ReponseUtilisateur = z.infer<typeof reponseUtilisateurSchema>;
export type ImageCapturee = z.infer<typeof imageCaptureeSchema>;
export type AnalyseVision = z.infer<typeof analyseVisionSchema>;
export type ModeleVision = z.infer<typeof modeleVisionSchema>;
export type ReponseQuestion = z.infer<typeof reponseQuestionSchema>;
export type RendezVous = z.infer<typeof rendezVousSchema>;
export type EtatServeur = z.infer<typeof etatServeurSchema>;
export type Consentements = z.infer<typeof consentementsSchema>;
export type Conservation = z.infer<typeof conservationSchema>;
export type Frequence = z.infer<typeof frequenceSchema>;
export type Plage = z.infer<typeof plageSchema>;
export type Reglages = z.infer<typeof reglagesSchema>;
export type AlertePassee = z.infer<typeof alertePasseeSchema>;
export type EvenementCollecte = z.infer<typeof evenementCollecteSchema>;
export type ElementAlertes = AlertePassee | EvenementCollecte;
export type Historique = z.infer<typeof historiqueSchema>;
