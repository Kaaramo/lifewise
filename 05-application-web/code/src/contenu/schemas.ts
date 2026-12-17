/**
 * Schémas du contenu (SPEC §9). Écart consigné au journal : un maillon cite ses tâches au lieu de porter un état ;
 * son état se déduit d'elles (US-T12).
 */
import { z } from 'zod';

export const etatSchema = z.enum(['fait', 'en_cours', 'a_faire', 'a_confirmer'], {
  error: 'État inconnu : utiliser fait, en_cours, a_faire ou a_confirmer.',
});

export const lienSchema = z.strictObject({
  libelle: z.string().min(1, 'Libellé de lien vide.'),
  url: z.string().refine((u) => u.startsWith('/') || u.startsWith('https://'), {
    error: 'Un lien est interne (/...) ou en https.',
  }),
});

const numeroTache = z.string().regex(/^[1-6]\.[1-9]$/, { error: 'Numéro de tâche attendu : 2.4, 3.1...' });

export const tacheSchema = z.strictObject({
  numero: numeroTache,
  libelle: z.string().min(1),
  semaine: z.enum(['avant', 'S1', 'S2', 'S3', 'S4', 'fin', 'demande']),
  etat: etatSchema,
  /** Tâches de coordination de la sous-équipe 6 : comptées à part de l'application mobile. */
  volet: z.literal('coordination').optional(),
});

export const membreSchema = z.strictObject({
  nom: z.string().min(1),
  referent: z.boolean(),
  photo: z.string().startsWith('/medias/membres/').nullable(),
  /** Coordonnées transmises par chaque membre au groupe (17/12) ; null tant qu'elles ne sont pas reçues. */
  email: z.email().nullable(),
  /** Numéro au format international sans espace (+212…), mis en forme à l'affichage. */
  telephone: z.string().regex(/^\+212[5-7]\d{8}$/, 'Numéro marocain au format +212XXXXXXXXX.').nullable(),
  branche: z.string().nullable(),
  commits: z.number().int().min(0).nullable(),
  contribution: z.string().min(1, 'Chaque membre a une contribution écrite, même courte.'),
});

export const sousEquipeSchema = z.strictObject({
  numero: z.number().int().min(1).max(6),
  nom: z.string().min(1),
  nomCourt: z.string().min(1),
  mission: z.string().min(1),
  derniereLivraison: z.string().min(1),
  membres: z.array(membreSchema).min(1),
  taches: z.array(tacheSchema).min(1),
});

export const maillonSchema = z.strictObject({
  numero: z.number().int().min(1).max(7),
  nom: z.string().min(1),
  produit: z.string().min(1),
  equipes: z.array(z.number().int().min(1).max(6)).min(1),
  taches: z.array(numeroTache).min(1),
  preuve: z.string().min(1).max(110, { error: 'Preuve trop longue : une phrase de 110 caractères au plus.' }),
});

export const avanceeSchema = z.strictObject({
  date: z.iso.date(),
  personne: z.string().min(1),
  quoi: z.string().min(1).max(140),
  lien: lienSchema.optional(),
});

export const ecranSchema = z.strictObject({
  numero: z.number().int().min(1).max(13),
  nom: z.string().min(1),
  parcours: z.enum(['entree', 'quotidien', 'maitrise', 'demonstration']),
  image: z.string().startsWith('/medias/ecrans/'),
  phrase: z.string().min(1).max(120),
});

export const livrableSchema = z.strictObject({
  nom: z.string().min(1),
  equipe: z.string().min(1),
  echeance: z.string().min(1),
  etat: etatSchema,
});

export const ressourceSchema = z.strictObject({
  groupe: z.enum(['presenter', 'construire']),
  titre: z.string().min(1),
  description: z.string().min(1),
  type: z.enum(['PDF', 'Canva', 'GitHub', 'Drive', 'Vidéo', 'Web']),
  icone: z.enum(['play', 'presentation', 'file-text', 'users', 'braces', 'folder-open', 'github', 'notebook-pen', 'smartphone']),
  url: z.string().refine((u) => u.startsWith('/') || u.startsWith('https://'), { error: 'Lien interne ou https.' }),
});

export const projetSchema = z.strictObject({
  dateEtat: z.iso.date(),
  remise: z.string().min(1),
  presentationFinale: z.string().min(1),
  chiffres: z.strictObject({
    membres: z.number().int(),
    sousEquipes: z.number().int(),
    modeles: z.number().int(),
    commits: z.number().int(),
  }),
  ressources: z.array(ressourceSchema).min(1),
});

export const modeleVisionSchema = z.strictObject({
  nom: z.string(),
  precision: z.number().min(0).max(1),
  rappel: z.number().min(0).max(1),
  f1: z.number().min(0).max(1),
  inventes: z.number().min(0).max(100),
  tempsMedian: z.number().positive(),
  /** Même évaluation sur processeur seul, avant le passage au GPU. */
  cpu: z.strictObject({ f1: z.number().min(0).max(1), tempsMedian: z.number().positive() }),
  retenu: z.boolean(),
});

export const modeleDecisionSchema = z.strictObject({
  nom: z.string(),
  seulJustes: z.number(),
  seulJsonValide: z.number(),
  seulLatence: z.number(),
  hybrideConformes: z.number(),
  hybrideInterdites: z.number(),
  hybrideLatence: z.number(),
  retenu: z.boolean(),
});

export type Etat = z.infer<typeof etatSchema>;
export type Lien = z.infer<typeof lienSchema>;
export type Tache = z.infer<typeof tacheSchema>;
export type Membre = z.infer<typeof membreSchema>;
export type SousEquipe = z.infer<typeof sousEquipeSchema>;
export type Maillon = z.infer<typeof maillonSchema>;
export type Avancee = z.infer<typeof avanceeSchema>;
export type Ecran = z.infer<typeof ecranSchema>;
export type Livrable = z.infer<typeof livrableSchema>;
export type Ressource = z.infer<typeof ressourceSchema>;
export type Projet = z.infer<typeof projetSchema>;
export type ModeleVision = z.infer<typeof modeleVisionSchema>;
export type ModeleDecision = z.infer<typeof modeleDecisionSchema>;
