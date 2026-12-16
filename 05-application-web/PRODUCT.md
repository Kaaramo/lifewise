# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) en export statique, TypeScript strict, Tailwind CSS, motion, lucide-react, Zod. Fixé par le plan
`docs/superpowers/plans/2026-12-07-tableau-de-bord.md`.

## Users

Le Pr. Otman Aghzout, encadrant du module Computer Vision (BDAI3, ENSA Tétouan), qui reçoit les équipes une à une le
jeudi 10/12/2026, dix minutes chacune, site projeté au tableau ; puis qui le rouvre seul, souvent sur son téléphone.
Les douze membres de l'équipe, dans la salle, qui cherchent leur travail à l'écran. Karamo Sylla, responsable du
projet, qui présente le site et tient son contenu.

## Product Purpose

Montrer tout le projet LIFEWISE à partir d'une seule adresse : ce qu'on construit, la chaîne et l'état de chaque
maillon, qui a fait quoi, ce que les modèles ont donné, l'application, l'avancement, et chaque livrable en un clic. On
évite de passer devant le professeur du Drive à la vidéo, puis au guide, au rapport, à l'application et au notebook.
Réussite : le professeur sait, en dix minutes, ce qui marche, qui travaille et ce qui sera prêt pour la présentation
finale de la semaine du 14/12.

## Positioning

LIFEWISE est un assistant qui n'attend pas qu'on lui parle : au moment de passer la porte, un boîtier voit partir,
la vision repère ce qui est emporté, un petit modèle décide, le téléphone invite à vérifier (« Pensez à vérifier
votre portefeuille »), jamais à affirmer un oubli. Le site est la vitrine de ce projet d'école, pas un produit
commercial : il rend compte, chiffres et pièces à l'appui.

## Operating Context

Séance de remise en salle, projecteur 1080p, Karamo aux commandes ; le professeur pose ses questions maillon par
maillon. Ensuite, consultation seule sur téléphone (390 px). Le site tourne en local pour la séance ; aucune mise en
ligne sans l'accord de Karamo.

## Capabilities and Constraints

Huit onglets : vue d'ensemble, le projet, architecture, équipes, résultats, application mobile, avancement,
ressources. Contenu tiré d'un seul module typé (`src/contenu/`), relu par Karamo. États des tâches : fait, en cours,
à faire, à confirmer. Aucun rouge pour juger une équipe. Pas de serveur, pas de formulaire, pas de compte.

## Brand Commitments

Charte LIFEWISE retenue le 21/11/2026, tirée du langage de WHOOP : fond noir `#0A0A0B`, surfaces `#17181A`, filets
`#2A2C30`, texte `#F4F4F2`, secondaire `#8B8F96` ; orange `#FF7A1A` seule couleur de marque ; vert `#2BD67B` et jaune
`#FFC233` réservés aux états. Figtree (titres en poids léger, texte), Barlow (chiffres), Barlow Condensed (surtitres en
capitales). Logo : l'anneau incomplet (trois arcs, deux orange, un éteint) et le mot LIFEWISE, tracés des SVG sans
retouche. Signature validée : « Au bon moment, sans qu'on le demande. » Textes en français, sans tiret cadratin.
Karamo veut un tableau de bord « de zinzin », premium, moderne, mémorable, jamais générique.

## Evidence on Hand

Vidéo de présentation v2 (1 min 55, voix off). Deux visuels 4K (scénario global, scénario pilote). Treize écrans de
l'application mobile et quatre planches de parcours. Résultats de la Vision (trois modèles, vingt images annotées,
cinq figures), de la Décision (comparatif de trois petits modèles, bilan S2), de la Data (contrat d'interface 0.1.0,
historique SQLite, jeu de photos). Guide Canva de 58 pages, rapport LaTeX, charte, logo, missions. Absences à ne pas
combler par l'invention : travail de l'équipe IoT, de l'équipe web et d'Amine Sbah (non montré au 07/12), photos de
deux membres.

## Product Principles

- Rendre compte, pas vendre : chaque affirmation renvoie à une pièce vérifiable.
- Le professeur comprend l'état du projet avant que Karamo ne parle.
- Chaque membre retrouve son travail sous son nom, dit avec justesse.
- La pièce elle-même (vidéo, écrans, chiffres) passe avant le texte qui la décrit.

## Accessibility & Inclusion

Contraste 4,5:1 pour tout texte (le gris `#5E6269` ne porte jamais de texte), aucun texte sous 12 px, navigation au
clavier, `prefers-reduced-motion` respecté, cibles de 44 px sur téléphone.
