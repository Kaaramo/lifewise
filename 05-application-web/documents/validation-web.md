# Fiche de validation web — 08/12/2026

État : **VERIFIED(mock)** pour le parcours ciblé, **BLOCKED(real)** pour l’intégration, **NEEDS_REVIEW** pour la coordination. Aucun déploiement distant. Sources créées exclusivement dans le module 05, branche `said-jadli`.

## Preuves exécutées

| Bloc | Commande / action | Résultat constaté |
|---|---|---|
| B0 | `git rev-parse --show-toplevel`, `git branch --show-current`, `git status --short`, branches/logs/arbres Git | Racine commune, said-jadli, HEAD 5b4aa6d ; modification initiale du `.gitignore` préservée |
| B0 | Lecture des six contextes, README, guide, mission, recherche code/contrat/Data | Aucun code web initial ; contrat et API absents ; voir matrice d’intégration |
| B1 | `node --version`, `npm --version`, registre npm, `npm install --offline=false --cache .npm-cache --no-audit --no-fund` | Node 24.14.0, npm 11.9.0 ; installation code 0 ; lockfile créé |
| B1/B7 | `npm run build` final | Code 0 ; Next 16.5.1 ; quatre routes statiques générées |
| B2–B5 | `npm test` final | Code 0 ; 6 tests réussis : KPI, absence d’évaluation/données, doublons, filtres/date/fuseau, corrections/réglages persistants, suppression sans reseed, corruption/refus de stockage et heures invalides |
| B7 | `npm run typecheck`, `npm run lint` finaux | Codes 0 ; TypeScript strict et ESLint Next |
| B3/B5/B7 | `npm run test:e2e` final, sur serveur `npm run start` | Code 0 ; 4 tests réussis en 4,2 s : parcours complet et erreur de stockage, chacun en Chromium desktop et mobile |
| B7 | Revue visuelle via chargement des PNG réels | Dashboard desktop, correction desktop et correction mobile inspectés ; détail replacé avant la liste sur écran étroit |
| B8 | README, procédure d’intégration/serveur, rapport et trame de guide | Sources rédigées ; compilation LaTeX globale et PPTX final non réalisés |

Les tests navigateur utilisent les profils Desktop Chrome (1280×720 CSS) et iPhone 13 (390×664 CSS, Chromium émulé, pas Safari ni appareil physique). Le test vérifie la navigation des quatre écrans, correction puis reload, original conservé, réglages puis reload, focus initial sur Annuler, annulation sans effacement, confirmation puis reload, état vide et utilité non évaluée. Il vérifie aussi le lien d’évitement au clavier, l’absence de débordement horizontal sur le détail et la vue vide, et l’absence d’erreur JavaScript du parcours. Il ne constitue pas un audit complet WCAG.

Les captures réelles sont dans `documents/captures/` : dashboard, détail corrigé, indicateurs, réglages, état vide, chacun en desktop et mobile. Elles contiennent seulement les scénarios synthétiques et l’heure réelle de correction de la démo. La validation de la coordination reste à obtenir.

## Échecs rencontrés puis traités

- npm limité au cache : `ENOTCACHED`. Installation réseau autorisée avec cache local au module.
- Premier test Node : `spawn EPERM`. Exécution des tests dans le processus courant avec `--test-isolation=none` (Node 24).
- Premier lint : deux erreurs de mise à jour d’état dans les effets. Sélection de détail déplacée dans les paramètres de route ; initialisation du store asynchrone.
- Premier build : compilation réussie, puis `spawn EPERM` au sous-processus TypeScript. Build relancé avec permission d’exécution des sous-processus, sans désactiver le typage ; succès.
- Premier E2E : Chromium correspondant à Playwright absent. `npx playwright install chromium` autorisé puis exécuté avec succès.
- E2E suivants : sélecteur de label exact et doublon de rôle `alert` avec l’annonceur Next, puis rechargement avant la fin de navigation. Sélecteurs accessibles et attente d’URL corrigés. Dernier passage : quatre réussites.

## Limites et reprise

L’API réelle, le schéma partagé et l’authentification ne sont pas disponibles dans le dépôt inspecté ; aucune requête réelle ni suppression réelle n’a été testée. La procédure serveur est préparée, mais aucun hôte n’est autorisé ou vérifié. La synchronisation Git reste différée car l’arbre était modifié au démarrage ; références distantes inspectées localement uniquement. Le travail non publié d’Aymane reste inconnu.

La simulation conserve ses données par navigateur/origine. Les préférences n’agissent pas sur le matériel. La politique de conservation réelle et les définitions finales des indicateurs restent à confirmer avec Data. L’utilisation de la police système et l’interface graphique demandent une validation de coordination.

Reprise locale : depuis la racine, `cd 05-application-web/code`, puis `npm ci` sur une nouvelle installation et `npm run dev`. Pour une revue : commandes du README. Pour B6 : obtenir le contrat et implémenter un adaptateur réel dans le seul module web. Aucun commit, push, PR ou déploiement effectué.

Contrôle de clôture : `git diff --check` code 0. Le serveur `npm run dev`, initialement bloqué par `spawn EPERM` en sandbox, a démarré avec permission des sous-processus (prêt en 497 ms), puis une requête HTTP locale à `/` a renvoyé 200. Il a été arrêté après contrôle. Next dev a généré `code/AGENTS.md`, lu et conservé pour les prochaines sessions ; aucun fichier d’instructions n’existait initialement. Revue Git : seuls le module 05 et la modification préexistante du `.gitignore` racine apparaissent. Les dix PNG totalisent environ 2,4 Mo ; caches, dépendances, builds et traces de test sont ignorés localement.
