# Tableau de bord du projet LIFEWISE

Site statique (Next.js, export dans `out/`) qui montre tout le projet : chaîne, équipes, résultats, application,
avancement, ressources. SPEC et user stories dans `../documents/`.

## Lancer

```powershell
npm install
npm run medias
npm run dev
```

Puis ouvrir http://localhost:3000. `npm run medias` recopie les médias (écrans, visuels, figures de la Vision, vidéo,
PDF) depuis l'espace de coordination, par défaut `../../../Computer Vision` ; un autre dossier se passe en argument :
`npm run medias -- "D:/LIFEWISE"`. La vidéo n'entre pas dans Git ; sans elle, le lecteur le dit.

## Mettre à jour le contenu

Tout ce que le site affiche vient de `src/contenu/` :

| Fichier | Ce qu'on y change |
|---|---|
| `equipes.ts` | État d'une tâche (`fait`, `en_cours`, `a_faire`, `a_confirmer`), contribution, commits, photo d'un membre |
| `chaine.ts` | Preuve d'un maillon (son état se déduit de ses tâches) |
| `avancement.ts` | Journal des avancées, livrables, difficultés, prochaines étapes |
| `resultats.ts` | Chiffres de la Vision et de la Décision |
| `projet.ts` | Date de l'état, chiffres clés, ressources et leurs liens |

Une donnée invalide arrête le serveur avec le fichier et le champ en cause.

## Photos des membres

Déposer les photos dans `medias-sources/membres/` (`Prenom_Nom.jpg`, ignoré par Git), lancer `npm run medias`, puis
renseigner `photo: '/medias/membres/prenom-nom.webp'` dans `equipes.ts`. Sans photo, le site montre les initiales.
