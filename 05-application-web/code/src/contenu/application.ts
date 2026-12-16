/** Les treize écrans de l'application mobile, par parcours (planches de `Application mobile/Écrans/Planches/`). */
import type { Ecran } from './schemas';

export const parcours = [
  { cle: 'entree', libelle: "L'entrée" },
  { cle: 'quotidien', libelle: 'Tous les jours' },
  { cle: 'maitrise', libelle: 'Garder la main' },
  { cle: 'demonstration', libelle: 'Démonstration' },
] as const;

export const ecrans: Ecran[] = [
  { numero: 1, nom: 'Bienvenue', parcours: 'entree', image: '/medias/ecrans/01-bienvenue.webp', phrase: 'Ce que LIFEWISE fait, et le rôle de ce téléphone.' },
  { numero: 2, nom: 'Consentement', parcours: 'entree', image: '/medias/ecrans/02-consentement.webp', phrase: "Ce que l'utilisateur accepte, une ligne à la fois." },
  { numero: 3, nom: 'Relier le boîtier', parcours: 'entree', image: '/medias/ecrans/03-relier-le-boitier.webp', phrase: 'Un code à six chiffres relie le téléphone au boîtier.' },
  { numero: 4, nom: 'Accueil', parcours: 'quotidien', image: '/medias/ecrans/04-accueil.webp', phrase: "L'anneau dit ce que la caméra voit des trois objets." },
  { numero: 5, nom: 'Notification', parcours: 'quotidien', image: '/medias/ecrans/05-notification-ecran-verrouille.webp', phrase: "Trois réponses, sans ouvrir l'application." },
  { numero: 6, nom: 'Alertes', parcours: 'quotidien', image: '/medias/ecrans/06-alertes.webp', phrase: 'La semaine, et la réponse donnée à chaque alerte.' },
  { numero: 7, nom: "Détail d'une alerte", parcours: 'quotidien', image: '/medias/ecrans/07-detail-alerte.webp', phrase: "Ce que la caméra a vu, et pourquoi l'alerte est partie." },
  { numero: 8, nom: 'Historique', parcours: 'maitrise', image: '/medias/ecrans/08-historique.webp', phrase: "Les départs de la semaine et l'heure habituelle." },
  { numero: 9, nom: 'Demander à LIFEWISE', parcours: 'maitrise', image: '/medias/ecrans/09-demander-a-lifewise.webp', phrase: 'Une question en français, une réponse avec sa certitude.' },
  { numero: 10, nom: 'Réglages', parcours: 'maitrise', image: '/medias/ecrans/10-reglages.webp', phrase: 'Plage surveillée, conservation et effacement.' },
  { numero: 11, nom: 'Collecte en pause', parcours: 'maitrise', image: '/medias/ecrans/11-collecte-en-pause.webp', phrase: "La caméra s'arrête, et l'heure de reprise est dite." },
  { numero: 12, nom: 'Laboratoire vision', parcours: 'demonstration', image: '/medias/ecrans/12-laboratoire-vision.webp', phrase: 'La caméra du téléphone, et ce que nos modèles y voient.' },
  { numero: 13, nom: 'Caméra du boîtier', parcours: 'demonstration', image: '/medias/ecrans/13-camera-du-boitier.webp', phrase: 'Un second téléphone joue la caméra posée face à la porte.' },
];
