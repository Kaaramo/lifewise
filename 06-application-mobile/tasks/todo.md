# Application mobile : suivi du lot

Plan : `docs/superpowers/plans/2026-12-06-application-mobile.md`. Spec : `06-application-mobile/documents/`.
Chaque tâche est cochée « écrite, non testée » à son commit ; la vérification se fait d'un bloc à la tâche 16.

## Préparation

- [x] Maquettes validées dans Claude Design, treize écrans exportés (06/12)
- [x] SPEC et user stories (06/12)
- [x] Framework : Expo, retenu par Karamo (06/12)
- [x] Plan d'implémentation (06/12)

## Écriture

- [x] 1. Socle Expo, thème, textes et heures (écrite, non testée)
- [x] 2. Contrat et formes de données (écrite, non testée)
- [x] 3. Stockage local et aiguillage (écrite, non testée)
- [x] 4. Client API, HTTP et démo (écrite, non testée)
- [x] 5. Réponses et file hors réseau (écrite, non testée)
- [x] 6. Composants de base (écrite, non testée)
- [x] 7. Anneau de vérification (écrite, non testée)
- [x] 8. Parcours d'entrée (écrite, non testée)
- [x] 9. Écoute des alertes et notifications (écrite, non testée)
- [x] 10. Onglets et accueil (écrite, non testée)
- [x] 11. Alertes et détail (écrite, non testée)
- [x] 12. Historique et questions (écrite, non testée)
- [x] 13. Réglages et pause (écrite, non testée)
- [x] 14. Laboratoire vision (écrite, non testée)
- [x] 15. Rôle caméra du boîtier (écrite, non testée)

## Vérification (d'un bloc)

- [x] 16.1 Types : `tsc --noEmit`, code 0
- [x] 16.2 Linter : `expo lint`, 0 erreur, 0 avertissement
- [x] 16.3 Tests : 18 suites, 144 tests au vert
- [x] 16.4 Rendu web à 390 px comparé aux maquettes (`documents/preuves/web/`)
- [ ] 16.5 Essai sur téléphone avec Expo Go (Karamo), noté dans `documents/preuves/journal.md`

## Retouche après essai (06/12/2026)

- [x] Entrée animée du logo à chaque lancement, écran natif noir sans image (types, linter, 4 tests, rendu web image par image)
- [ ] Revoir l'entrée sur le téléphone (Expo Go montre d'abord son propre écran avec l'icône ; l'écran natif noir ne se voit que dans une vraie build)

## À obtenir des autres équipes (SPEC §10.4)

- [x] Data : `confirm` dans `user.response` (16/12)
- [ ] Data : réception `POST /images`
- [ ] Backend : routes liaison, état, question, correction, effacement (`confirm` obtenu le 16/12)
- [ ] Vision : route `POST /vision/analyser` avec cadres normalisés

## Répétition de bout en bout (16/12/2026)

- [x] Chaîne sur ordinateur : photo réelle, prétraitement, YOLO-World, décision, alerte dans l'application, « Je l'ai », historique (`documents/preuves/journal.md`)
- [x] `confirm` de bout en bout (contrat, backend avec migration, Data, adaptateur) ; compte des objets vus corrigé ; textes du consentement alignés sur le relais
- [x] Vérification : backend 19 tests, moteur 22, Data 8, application 19 suites et 165 tests, types et linter
- [ ] Même parcours sur le téléphone avec Expo Go, puis démonstration filmée (tâche 6.7)
