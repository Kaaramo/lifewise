/** Les sept maillons de la chaîne ; leur état se déduit des tâches citées (SPEC §5.2, plan tâche 2). */
import type { Maillon } from './schemas';

export const maillons: Maillon[] = [
  {
    numero: 1,
    nom: 'Capteurs',
    produit: 'Mesures et images horodatées',
    equipes: [1],
    taches: ['1.4', '1.5'],
    preuve: 'Banc Raspberry Pi 3 et caméra IMX219 validé ; capteurs de départ spécifiés, à câbler.',
  },
  {
    numero: 2,
    nom: 'Prétraitement',
    produit: 'Images utiles, objet contexte',
    equipes: [2],
    taches: ['2.4', '2.5'],
    preuve: 'Prétraitement et objet contexte écrits, avec leurs tests.',
  },
  {
    numero: 3,
    nom: 'Analyse VLM',
    produit: 'Objets vus et confiance',
    equipes: [3],
    taches: ['3.2', '3.3', '3.4'],
    preuve: 'Trois modèles évalués sur processeur puis sur GPU ; Moondream2 retenu, exécuté sur un GPU dans le cloud.',
  },
  {
    numero: 4,
    nom: 'Fusion contextuelle',
    produit: 'Règles : départ, objets, agenda',
    equipes: [4],
    taches: ['4.1'],
    preuve: 'Règles du scénario pilote écrites, avec 22 tests.',
  },
  {
    numero: 5,
    nom: 'Décision SLM',
    produit: 'Décision et justification',
    equipes: [4],
    taches: ['4.2', '4.3', '4.4'],
    preuve: 'Trois petits modèles comparés ; les règles décident, Phi-4 Mini rédige.',
  },
  {
    numero: 6,
    nom: 'Notification mobile',
    produit: 'Alerte et trois réponses',
    equipes: [6],
    taches: ['6.4', '6.6'],
    preuve: "Application reliée à l'API commune : alertes, réponses, historique.",
  },
  {
    numero: 7,
    nom: 'Historique local',
    produit: 'Événements dans SQLite',
    equipes: [2, 4, 5],
    taches: ['2.6', '4.7', '5.3'],
    preuve: "Historique SQLite du backend, lu par les applications à travers l'API.",
  },
];
