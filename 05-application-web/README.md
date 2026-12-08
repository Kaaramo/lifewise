# LIFEWISE · Application web

Équipe : Saïd Jadli (référent), Aymane Hayoun. Missions : `docs/equipes/05 Application web.md` à la racine du dépôt.

Tableau de bord Next.js App Router / React / TypeScript strict, styles CSS locaux, sans service externe ni police distante. Quatre routes : `/`, `/historique`, `/indicateurs`, `/reglages`.

**Mode livré : simulation explicite, données synthétiques uniquement.** Le contrat partagé, le backend et les formats Data sont absents de l’état local inspecté le 08/12/2026. Aucun endpoint HTTP officiel n’est inventé. Aucun accès SQLite, caméra ou capteur réel.

## Lancement depuis la racine du dépôt

Prérequis testé : Node 24.14.0, npm 11.9.0. Node 24 recommandé (les tests utilisent `--test-isolation=none`).

```powershell
cd 05-application-web/code
npm ci
npm run dev
```

Ouvrir http://127.0.0.1:3000 (adresse locale seulement). Le serveur écoute sur la boucle locale.

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Production locale : `npm run build`, puis `npm run start`. Le lockfile fait autorité. Si Windows bloque les sous-processus avec `spawn EPERM`, exécuter le contrôle dans un terminal disposant des permissions nécessaires ; ne pas désactiver les vérifications du projet.

## Démonstration

1. Vue d’ensemble : identifier le badge « Simulation — données fictives ». Les 12 événements de référence du 3 au 8 décembre 2026 donnent 8 alertes, 3 jugées utiles sur 4 évaluées (75 %, couverture 50 %).
2. Ouvrir la dernière recommandation ou un événement de l’historique. Lire contexte, observations, incertitude, décision, justification et réponse.
3. Corriger une observation et recharger : la correction horodatée persiste, séparée de l’original. Le détail sélectionné reste dans l’URL.
4. Consulter types d’alertes et routines, modifier la période. Les heures sont affichées en `Africa/Casablanca`, choix de démonstration à confirmer avec Data.
5. Enregistrer fréquence et plage, recharger. Les plages nocturnes sont refusées explicitement. Les préférences ne pilotent aucun matériel.
6. Supprimer l’historique de simulation, annuler une première fois, puis confirmer. Historique et KPI restent vides après rechargement ; réglages conservés.
7. Pour rejouer, utiliser l’action distincte « Réinitialiser les données de démonstration », qui remplace aussi les réglages et corrections synthétiques.

## Stockage et erreurs

La clé navigateur `lifewise:demo:v1` contient exclusivement la simulation. Les scénarios ne sont initialisés que lorsque la clé n’existe pas ; une suppression stocke `events: []`. Un JSON corrompu reste conservé et produit une erreur visible, avec réessai et réinitialisation explicite confirmée. Un refus de stockage bloque la sauvegarde et affiche une erreur. La synchronisation entre onglets relit les changements ; l’édition concurrente reste limitée par le modèle de stockage local (dernier enregistrement).

Une réponse « Ignorer » ou « Rappeler » n’est jamais une note d’utilité. Sans évaluation : « Non évalué ». Les barres incluent leurs valeurs textuelles, période et effectifs. Aucun indicateur n’est une mesure scientifique du modèle.

## Configuration et intégration

Aucun fichier `.env` nécessaire. Seule variable utilisée : `NEXT_PUBLIC_LIFEWISE_MODE`, valeur par défaut `mock`. La valeur publique `real` produit une indisponibilité explicite, sans lecture réseau ni bascule silencieuse. Une autre valeur produit une erreur de configuration. Les variables publiques Next.js sont fixées lors du build.

Le modèle `src/lib/types.ts` est **interne**, non contractuel. Les composants passent par `LifewiseApi` ; `src/lib/api.ts` fournit l’adaptateur mock et la sélection de mode. L’adaptateur réel reste à écrire après validation des contrats, de l’authentification et des permissions. Voir [intégration et accès serveur](documents/integration-et-serveur.md).

Preuves et limites : [fiche de validation](documents/validation-web.md). Le tracker local `documents/codex-context/progress-tracker.md` est ignoré par la règle Git racine existante ; la fiche versionnable conserve les preuves utiles à l’équipe.

## État de livraison

Sources et tests dans `code/`, documentation dans `documents/`, sections LaTeX dans `rapport/`, trame de présentation dans `guide/`. Validation graphique et fonctionnelle de coordination à obtenir. Aucun déploiement distant ni URL publique livrée ; aucun commit, push ou PR effectué par l’agent.
