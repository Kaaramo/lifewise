# Intégration et accès serveur — 08/12/2026

## Audit et décisions

Racine : `G:/BDAI3/aghzout/lifewise`, branche `said-jadli`, HEAD `5b4aa6d`. Seul changement suivi initial : `.gitignore` racine, laissé intact. Aucun `AGENTS.md` trouvé dans le dépôt ou les parents inspectés. Six fichiers de contexte lus, README racine/web/Data/backend, guide des branches et mission web lus.

`05-application-web/code/`, `04-decision-backend/code/`, `02-data/code/` et `02-data/donnees/` ne contenaient que `.gitkeep`. `docs/contrat-interface.md` absent. Aucun schéma, scénario Data, OpenAPI ou route backend trouvé. Les références locales `origin/main` et `origin/aymane-hayoun` pointaient sur le même état de code web que HEAD (diff web vide, divergence HEAD/main : 0/0). Ce constat ne prouve pas l’absence de travail non publié par Aymane. Pas de fetch/pull : arbre initial non propre, synchronisation différée conformément aux garde-fous utilisateur. Aucun accès distant Git effectué.

Stack créée au bon emplacement : Next 16.5.1, React 19.3.1 (versions constatées au registre npm), TypeScript 5.9 selon lockfile, CSS. Node 24.14.0 compatible avec l’exigence Next >=20.9.0 ; les tests demandent Node 24. Pas de projet ni dépôt imbriqué. Sans-serif système temporaire ; charte typographique officielle à confirmer. Identité textuelle LIFEWISE inspirée des couleurs existantes ; aucun visuel n’est présenté comme approuvé.

## Matrice API réelle

| Fonction | Méthode / endpoint constaté | Source inspectée | État |
|---|---|---|---|
| Historique et détail | Aucun | `04-decision-backend/code/.gitkeep`, contrat absent | BLOCKED |
| Correction | Aucun | mêmes sources | BLOCKED |
| Lecture/écriture des réglages | Aucun | mêmes sources | BLOCKED |
| Suppression historique | Aucun | mêmes sources | BLOCKED |
| Indicateurs / évaluations explicites | Aucun | `02-data/code/.gitkeep`, `donnees/.gitkeep` | BLOCKED |
| Santé backend / authentification | Aucun | README backend, code vide | BLOCKED |

Les méthodes `read`, `correctObservation`, `updateSettings`, `deleteHistory`, `resetDemo` sont une interface frontend interne. Ce ne sont pas des endpoints officiels. Aucun mapping officiel ne peut être validé en l’absence de contrat.

## Reprise de l’intégration avec Data et backend

Obtenir le contrat versionné et un exemple JSON synthétique pour observations, alertes, réponses, évaluations, corrections et réglages ; préciser identifiants, dates/fuseaux, échelle de confiance, champs inconnus, pagination et erreurs. Confirmer l’authentification, les autorisations, CORS et un environnement de test isolé. Définir la portée réelle de suppression (événements, corrections, sauvegardes, images) et la conservation ; aucune durée n’est présumée.

Implémenter un adaptateur de `LifewiseApi` avec validation des entrées réseau, statuts HTTP et erreurs visibles. Garder le mapping séparé et ne jamais utiliser le stockage mock pour un historique réel. Agréger toutes les pages ou consommer des agrégats backend documentés. Vérifier les lectures puis les mutations sur scénarios de test autorisés ; aucune suppression réelle pendant les tests de développement. Garder le mock disponible et explicite, sans repli automatique.

## Procédure serveur à exécuter après autorisation

Le build et le serveur local sont la préparation ; aucune autorisation d’hébergement distant n’a été fournie. Aucun serveur ni domaine n’est confirmé. Pour une démo synthétique autorisée, installer Node 24 sur l’hôte, transférer les seules sources web et le lockfile, puis exécuter depuis `code/` :

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

Le serveur écoute par défaut sur `127.0.0.1:3000`. Un administrateur doit configurer le service Node, le proxy HTTPS et le domaine, puis vérifier les quatre routes, rechargements et mutations de démo depuis l’adresse publiée. Ne pas exposer directement le port d’un Raspberry Pi ou SQLite. Cette procédure distante reste non exécutée. Le stockage local est propre à chaque navigateur et origine : une démo sur un autre domaine commence avec ses propres données.

Pour des données réelles, ajouter au préalable un contrôle d’accès côté serveur et une politique adaptée aux données personnelles. Aucun token privé dans `NEXT_PUBLIC_*`. Il n’existe actuellement aucune variable d’URL API ni aucun proxy configuré.

## Préparation Git (à exécuter seulement après accord)

Depuis la racine, revoir `git status --short`, `git diff --check`, les fichiers non suivis et la fiche de validation. Pour préparer un commit limité au module : `git add -- 05-application-web`, puis inspecter `git diff --cached`. Le tracker ignoré reste local ; les preuves partagées sont dans `documents/validation-web.md`. Après autorisation explicite seulement : `git commit -m "web : tableau de bord de simulation persistant"` puis `git push origin said-jadli`. Préparer une PR vers main relue, sans intégrer automatiquement une branche concurrente.
