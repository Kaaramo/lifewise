# Tableau de bord du projet LIFEWISE : plan d'implémentation

> **Pour l'exécution :** suivre les tâches dans l'ordre ; cases à cocher (`- [ ]`). Projet académique : pas de suite
> de tests. Chaque tâche écrit son code, est marquée « écrite, non vérifiée » dans `05-application-web/tasks/todo.md`,
> puis commitée. La tâche 0 (esquisses) s'arrête sur la validation de Karamo. La tâche 11 vérifie tout d'un bloc, par
> le rendu réel.

**Objectif :** un site statique de huit onglets qui montre tout le projet LIFEWISE (vidéo, chaîne, équipes, résultats,
application, avancement, ressources), dans la charte, prêt pour la remise du jeudi 10/12.

**Architecture :** Next.js (App Router) en export statique. Les pages sont des composants serveur qui lisent un
module de contenu typé et validé par Zod ; l'interactivité (menu de téléphone, accordéon, volets, visionneuse,
lecteur, animations) vit dans quelques composants client. Les médias sont recopiés dans `public/medias/` par un script
qui part des sources (espace de coordination, branches des équipes).

**Pile :** Next.js 16.5 (`create-next-app` 16.5.1), React 19, TypeScript strict, Tailwind CSS 4.3 (`@tailwindcss/postcss`,
jetons en `@theme`), motion 15 (`motion/react`), lucide-react 1.88, Zod 4.6, sharp 0.35 (script seulement), Node 24.

**Spec :** `05-application-web/documents/SPEC-Tableau-de-bord.md` et
`05-application-web/documents/USER-STORIES-Tableau-de-bord.md`.

## Global Constraints

- Code dans `05-application-web/code/`, branche `karamo-sylla` ; vérifier `git branch --show-current` avant chaque écriture ; jamais de poussée ni de mise en ligne sans demande écrite de Karamo.
- Aucune construction (`next build`) sans la demande de Karamo : on travaille avec `next dev`.
- Couleurs : uniquement `#0A0A0B`, `#17181A`, `#2A2C30`, `#F4F4F2`, `#8B8F96`, `#5E6269`, `#FF7A1A`, `#0A0A0B` sur orange, `#2BD67B`, `#FFC233`, `#121315` ; `#FF3B4E` jamais pour un état d'équipe.
- `#5E6269` jamais pour un texte (2,9:1 sur la surface) : points d'état, traits, flèches seulement.
- Orange : repère de l'onglet actif et au plus un lien d'action par page ; le symbole du logo garde ses couleurs.
- Aucune carte dans une carte, aucune ombre, aucun dégradé, aucun halo.
- Polices : Figtree 300/400/500/600, Barlow 500/600, Barlow Condensed 700, par `next/font/google` ; aucun texte sous 12 px.
- Textes en français, sans tiret cadratin ; textes fixes des pages mot pour mot depuis la SPEC §5.
- Toutes les données affichées viennent de `src/contenu/` ; une donnée invalide arrête le serveur avec un message qui nomme le fichier et le champ.
- Tableaux à plusieurs faits par ligne : filets verticaux continus, en-tête compris.
- Hauteur : aucun onglet au-delà de 1 800 px de contenu à 1440 × 900.
- Logo : tracés des SVG de `Marque/Logo/SVG/` sans retouche.
- `noindex, nofollow` sur toutes les pages ; liens externes en nouvel onglet avec `rel="noopener noreferrer"`.
- La vidéo n'entre pas dans Git.
- Message de commit : `grep -icE 'co-authored|claude|assistant|generated with'` doit rendre 0.

## Review Focus

- **Ancre au premier chargement** : `/equipes#equipe-3` ouvert depuis un message doit déplier la Vision et y défiler, pas seulement après un clic interne. Vérifié en tâche 11.
- **Paramètre de volet inconnu** : `/resultats?volet=xyz` doit montrer la Vision, sans erreur. Vérifié en tâche 11.
- **Photo absente** : un membre sans photo montre ses initiales sur `#2A2C30`, jamais une image cassée. Vérifié en tâche 11 (Amine Sbah et Aymane Azaagag n'ont pas de photo au 07/12).
- **Vidéo non copiée** (copie fraîche du dépôt) : le lecteur garde son affiche et dit « Vidéo non copiée sur ce poste : lancer `npm run medias`. » au lieu d'un lecteur vide. Vérifié en tâche 11 en renommant le fichier.
- **Téléphone à 390 px** : aucun défilement horizontal de la page, même avec les tableaux de la Décision et de l'avancement. Vérifié en tâche 11.

---

### Task 0 : Esquisses HTML à valider (arrêt)

**Files:**
- Create: `05-application-web/esquisses/charte.css`, `vue-ensemble.html`, `equipes.html`, `resultats.html`, `application.html`
- Create: `05-application-web/esquisses/capturer.mjs`

**Interfaces:**
- Produces : la direction validée par Karamo (mise en page, échelle des titres, menu, anneaux, tableaux) que les tâches 4 à 9 reproduisent.

- [ ] **Étape 1 : composer les quatre pages en HTML statique**, au texte réel de la SPEC §5.2, §5.5 (ligne Décision ouverte), §5.6 (volet Vision), §5.7 (parcours « Tous les jours »), avec le menu latéral et les vrais médias (visuels, écrans, figure Vision). Polices Google en `<link>`.
- [ ] **Étape 2 : capturer** chaque page à 1440 × 900 (pleine page) et à 390 × 844 avec Playwright (Chromium de `ms-playwright`), sortie `esquisses/captures/`.
- [ ] **Étape 3 : relire à taille réelle**, composant par composant : alignements, pastilles, contraste, orange limité, hauteur ≤ 1 800 px ; corriger, recapturer.
- [ ] **Étape 4 : montrer à Karamo.** Arrêt : la tâche 1 ne commence qu'après sa validation. Une retouche demandée se refait ici.
- [ ] **Étape 5 : commit** `Tableau de bord : esquisses HTML validées`.

### Task 1 : Socle Next.js et jetons de la charte

**Files:**
- Create (par `npx create-next-app@16.5.1 code --ts --tailwind --app --src-dir --no-eslint --import-alias "@/*" --use-npm`): `05-application-web/code/`
- Modify: `next.config.ts`, `src/app/layout.tsx`, `src/styles/globals.css` (déplacé depuis `src/app/globals.css`), `.gitignore`
- Delete: pages et SVG du modèle, tout `AGENTS.md`, `CLAUDE.md` ou mention d'assistant créés par le modèle

**Interfaces:**
- Produces : classes Tailwind tirées de `@theme` : couleurs `fond`, `surface`, `filet`, `texte`, `texte-secondaire`, `inactif`, `marque`, `sur-marque`, `vu`, `a-verifier`, `piste` ; polices `font-figtree`, `font-barlow`, `font-barlow-condense` ; variables CSS `--font-figtree`, `--font-barlow`, `--font-barlow-condense`.

- [ ] **Étape 1 : créer le projet** dans `05-application-web/code/` (le dossier ne contient qu'un `.gitkeep` : le retirer d'abord).
- [ ] **Étape 2 : `next.config.ts`** : `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`.
- [ ] **Étape 3 : `globals.css`** : `@import "tailwindcss";` puis `@theme` avec les jetons de la SPEC §5.0 et les familles de polices ; `body` sur `#0A0A0B`, texte `#F4F4F2`, `font-feature-settings: "tnum"` sur la classe `.chiffres`.
- [ ] **Étape 4 : `layout.tsx`** : `lang="fr"`, trois polices `next/font/google` (`Figtree` poids 300 400 500 600, `Barlow` 500 600, `Barlow_Condensed` 700, `subsets: ['latin']`, `display: 'swap'`, une `variable` chacune), `metadata` avec `title: 'LIFEWISE · Tableau de bord du projet'` et `robots: { index: false, follow: false }`, enfants dans `<Coque>` (tâche 4) une fois écrite.
- [ ] **Étape 5 : `.gitignore`** : ajouter `public/medias/lifewise-presentation-v2.mp4` et `medias-sources/`.
- [ ] **Étape 6 : todo et commit** `Tableau de bord : socle Next.js et jetons de la charte`.

### Task 2 : Contenu typé et validé

**Files:**
- Create: `src/contenu/schemas.ts`, `projet.ts`, `equipes.ts`, `chaine.ts`, `resultats.ts`, `application.ts`, `avancement.ts`, `index.ts`, `verifier-medias.ts`

**Interfaces:**
- Produces (depuis `@/contenu`) :
  - types `Etat`, `Lien`, `Tache`, `Membre`, `SousEquipe`, `Maillon`, `Avancee`, `Ecran`, `Livrable` (inférés des schémas) ;
  - `projet: { dateEtat: string; chiffres: { membres: number; maillons: number; modeles: number; commits: number }; ressources: Ressource[] }` avec `Ressource = { groupe: 'presenter' | 'documenter' | 'construire'; titre: string; description: string; type: 'PDF' | 'Canva' | 'GitHub' | 'Drive' | 'Vidéo'; icone: string; url: string }` ;
  - `sousEquipes: SousEquipe[]`, `maillons: Maillon[]`, `avancees: Avancee[]`, `ecrans: Ecran[]`, `livrables: Livrable[]`, `difficultes: string[]`, `prochainesEtapes: string[]`, `resultats` (tableaux Vision, Décision, lignes Data) ;
  - `compterTaches(taches: Tache[]): { faites: number; enCours: number; total: number }` ;
  - `tachesDuMaillon(m: Maillon): Tache[]` (les tâches citées, retrouvées dans `sousEquipes`) ;
  - `etatMaillon(m: Maillon): Etat` (sur `tachesDuMaillon(m)`) ;
  - `verifierMedias(): void` (serveur seulement, `node:fs`).

- [ ] **Étape 1 : `schemas.ts`** tel que la SPEC §9, avec un changement : `maillonSchema` remplace `etat` par `taches: z.array(z.string().regex(/^[1-6]\.[1-9]$/)).min(1)` (l'état du maillon se déduit de ses tâches, US-T12). Écart consigné au journal (tâche 10).
- [ ] **Étape 2 : `etatMaillon`** : toutes les tâches `fait` → `fait` ; toutes `a_confirmer` → `a_confirmer` ; au moins une `fait` ou `en_cours` → `en_cours` ; sinon `a_faire`.
- [ ] **Étape 3 : `equipes.ts`** : tâches et libellés recopiés de `docs/equipes/0n *.md`, semaines de leur colonne « Échéance » (`à la demande` → `demande`) ; états initiaux de la SPEC §7. Contributions et commits :

| Membre | Branche | Commits | Contribution |
|--------|---------|---------|--------------|
| Adila Yassir (réf.) | `adila-yassir` | `null` | « Contribution présentée en séance. » |
| Mohamed Channa | `mohamed-channa` | `null` | « Contribution présentée en séance. » |
| Michel Sagesse Kolie (réf.) | `michel-sagesse-kolie` | 2 | « Écrit le prétraitement des images et ses tests ; constitué le jeu de photos de scénarios et l'agenda simulé de 69 rendez-vous. » |
| Zakaria Tahiri | `zakaria-tahiri` | 2 | « Écrit le contrat d'interface 0.1.0, son schéma JSON, l'objet contexte et l'historique SQLite, avec leurs tests. » |
| Amine Sbah | `amine-sbah` | `null` | « Contribution présentée en séance. » |
| Bachirou Konate (réf.) | `bachirou-konate` | 2 | « Mené les deux protocoles d'exploration de Moondream2, LLaVA 7B et YOLO-World, annoté les vingt images et écrit l'évaluation chiffrée ; proposé le champ status du contrat. » |
| Yasser Nadi | `yasser-nadi` | 3 | « Fait tourner LLaVA 7B en local avec Ollama et rassemblé les images de test. » |
| Adnane Qassiri (réf.) | `adnane-qassiri` | 1 | « Comparé Phi-4 Mini, Qwen3 4B et Ministral 3B, écrit le pipeline hybride règles et modèle, le bilan S2 et une proposition d'API. » |
| Aymane Azaagag | `aymane-azaagag` | 1 | « Écrit le moteur de règles du scénario pilote et ses 22 tests. » |
| Saïd Jadli (réf.) | `said-jadli` | `null` | « Contribution présentée en séance. » |
| Aymane Hayoun | `aymane-hayoun` | `null` | « Contribution présentée en séance. » |
| Karamo Sylla (réf.) | `karamo-sylla` | valeur de `git rev-list --count origin/main..karamo-sylla` | « Écrit l'application mobile et ce tableau de bord ; coordonné les équipes, monté le dépôt, le guide, le rapport, la charte et la vidéo. » |

  `commits: null` s'affiche « Travail hors dépôt ». La phrase « Contribution présentée en séance. » est neutre ; Karamo la remplace par la contribution réelle qu'il reçoit d'ici jeudi.
- [ ] **Étape 4 : `chaine.ts`** :

| # | Nom | Produit | Équipes | Tâches | Preuve |
|---|-----|---------|---------|--------|--------|
| 1 | Capteurs | Mesures et images horodatées | 1 | 1.4, 1.5 | « Montage présenté par l'équipe IoT à la remise. » |
| 2 | Prétraitement | Images utiles, objet contexte | 2 | 2.4, 2.5 | « Prétraitement et objet contexte écrits, avec leurs tests. » |
| 3 | Analyse VLM | Objets vus et confiance | 3 | 3.3, 3.4, 3.5 | « Trois modèles évalués sur vingt images annotées ; piste YOLO-World. » |
| 4 | Fusion contextuelle | Règles : départ, objets, agenda | 4 | 4.1 | « Règles du scénario pilote écrites, avec 22 tests. » |
| 5 | Décision SLM | Décision et justification | 4 | 4.2, 4.3, 4.4 | « Trois petits modèles comparés ; les règles décident, Phi-4 Mini rédige. » |
| 6 | Notification mobile | Alerte et trois actions | 6 | 6.4, 6.6 | « Application et notifications prêtes ; branchement à l'API à venir. » |
| 7 | Historique local | Événements dans SQLite | 2, 4, 5 | 2.6, 4.7, 5.3 | « Schéma SQLite et historique écrits ; branchement à l'API à venir. » |

- [ ] **Étape 5 : `resultats.ts`, `application.ts`, `avancement.ts`, `projet.ts`** : chiffres de la SPEC §5.6 ; treize écrans et phrases de la SPEC §5.7 ; douze livrables (guide p. 49) avec ces états : contrat `en_cours`, jeu de scénarios `en_cours`, choix de la caméra `a_confirmer`, guide v1 `en_cours`, choix du modèle de vision `en_cours`, chaîne sur ordinateur `en_cours`, API documentée `en_cours`, chaîne sur Raspberry Pi `a_faire`, application mobile reliée `en_cours`, tableau de bord web `en_cours`, démonstration filmée `a_faire`, rapport et guide final `en_cours` ; journal des six avancées (03/12 Bachirou, 03/12 Adnane, 02/12 Michel, 02/12 Zakaria, 04/12 Michel photos sur le Drive, 06/12 Karamo application mobile) ; difficultés et prochaines étapes de l'état des lieux du 07/12 ; `chiffres.commits` = `git rev-list --count --all` après `git fetch --all`, `modeles` = 6 ; douze ressources de la SPEC §5.9 (Canva en lien de lecture `https://www.canva.com/d/835vGws9bZ9jzDZ`, Drive `https://drive.google.com/drive/folders/1mpS7uLtcumDGc5CbD9npc4G5hhVoh2PU`).
- [ ] **Étape 6 : `index.ts`** : parse chaque fichier avec son schéma ; sur échec, `throw new Error(\`Contenu invalide dans src/contenu/${fichier} : ${chemin} : ${message}\`)` ; vérifie 12 membres et que chaque tâche citée par un maillon existe.
- [ ] **Étape 7 : `verifier-medias.ts`** (`import 'server-only'`) : `existsSync` sur chaque chemin `/medias/...` du contenu sauf la vidéo ; appelé par `layout.tsx`.
- [ ] **Étape 8 : faire confirmer les états et contributions par Karamo** (tableau envoyé dans la conversation), corriger, todo, commit `Tableau de bord : contenu typé et validé`.

### Task 3 : Médias

**Files:**
- Create: `outils/copier-medias.mjs` ; script `"medias": "node outils/copier-medias.mjs"` dans `package.json`
- Create (produits): `public/medias/**` (SPEC §8)

**Interfaces:**
- Consumes : chemins de médias de `src/contenu/*`.
- Produces : `public/medias/ecrans/01-bienvenue.webp` … `13-camera-du-boitier.webp`, `scenarios/global.webp`, `scenarios/pilote.webp`, `resultats/1_grille_resultats.png` … `5_courbe_seuil.png` et `4_yolo_world_boites.webp`, `membres/<prenom-nom>.webp`, `affiche-video.webp`, `lifewise-presentation-v2.mp4`, `lifewise-charte.pdf`, `lifewise-logo-usage.pdf`, `lifewise-missions.pdf`, `lifewise-rapport.pdf`.

- [ ] **Étape 1 : écrire le script** : racine de coordination passée en argument (défaut `../../../Computer Vision`), sharp pour les WebP (largeurs de la SPEC §8, qualité 82), `git show origin/bachirou-konate:<chemin>` pour les figures Vision, `ffmpeg -ss 4 -frames:v 1` pour l'affiche, copie simple pour PDF et vidéo, photos depuis `medias-sources/membres/` recadrées 192 × 192 (`fit: 'cover'`, `position: 'attention'`).
- [ ] **Étape 2 : photos des membres.** Demander l'accord de Karamo pour télécharger les photos du dossier Drive « 01 Photos des membres » (nom, source, taille) dans `medias-sources/membres/` ; sans accord, les membres gardent leurs initiales.
- [ ] **Étape 3 : lancer `npm run medias`** et lister ce qui est produit (noms et tailles).
- [ ] **Étape 4 : todo et commit** `Tableau de bord : médias et script de copie` (sans la vidéo ni `medias-sources/`).

### Task 4 : Coque et logo

**Files:**
- Create: `src/components/coque/coque.tsx`, `menu-lateral.tsx`, `barre-haut.tsx`, `feuille-menu.tsx`, `onglets.ts` ; `src/components/logo.tsx`

**Interfaces:**
- Consumes : `projet.dateEtat`.
- Produces : `ONGLETS: { numero: string; libelle: string; href: string }[]` (huit entrées de la SPEC §5.1) ; `<Coque>{children}</Coque>` ; `<Logo variante="horizontal" | "symbole" hauteur={number} />`.

- [ ] **Étape 1 : `logo.tsx`** : tracés recopiés de `horizontal-couleur-sur-noir.svg` et `symbole-couleur-sur-noir.svg` (et `symbole-petit-*` à 32 px et moins), `aria-label="LIFEWISE"`.
- [ ] **Étape 2 : menu latéral** (SPEC §5.1) : client, `usePathname` pour l'entrée active, repère orange en `motion.span layoutId="repere"` (280 ms, `[0.2, 0, 0, 1]`).
- [ ] **Étape 3 : barre du haut et feuille** sous 1024 px : bouton « Ouvrir le menu », feuille plein écran, fermeture par croix « Fermer le menu », Échap et choix d'une entrée ; focus rendu au bouton à la fermeture ; `AnimatePresence`.
- [ ] **Étape 4 : `coque.tsx`** : `MotionConfig reducedMotion="user"`, grille menu 264 px (232 px de 1024 à 1279) et contenu (padding 64 px 48 px 96 px, 1120 px au plus) ; fondu du contenu à chaque changement de route (240 ms).
- [ ] **Étape 5 : todo et commit** `Tableau de bord : coque et logo`.

### Task 5 : Composants communs

**Files:**
- Create: `src/components/tete-page.tsx`, `surtitre.tsx`, `pastille-etat.tsx`, `anneau-avancement.tsx`, `apparition.tsx`, `mise-en-avant.tsx`, `tableau.tsx`, `volet.tsx`, `ligne-lien.tsx`, `visionneuse.tsx`, `cadre-telephone.tsx`, `lecteur-video.tsx`, `grand-chiffre.tsx`

**Interfaces:**
- Consumes : `Etat`, `Ressource`.
- Produces :
  - `<TetePage surtitre titre introduction />`, `<Surtitre>{texte}</Surtitre>`
  - `<PastilleEtat etat={Etat} />` (libellés « Fait », « En cours », « À faire », « À confirmer »)
  - `<AnneauAvancement faites={number} enCours={number} total={number} taille={40 | 48 | 96} />`
  - `<Apparition delai?={number}>{children}</Apparition>`
  - `<MiseEnAvant ton="blanc" | "jaune">{children}</MiseEnAvant>`
  - `<Tableau colonnes={string[]} lignes={ReactNode[][]} colonneFixe?={boolean} />`
  - `<Volet positions={{ cle: string; libelle: string }[]} parametre?={string}>{(cle) => ReactNode}</Volet>` : sans `parametre`, état local ; avec, lu et écrit dans l'adresse (`useSearchParams`, `router.replace`), valeur inconnue → première position ; enveloppé dans `Suspense` par la page
  - `<LigneLien ressource={Ressource} principal?={boolean} />` (icône Lucide choisie par `ressource.icone` dans une table fermée : `play`, `presentation`, `palette`, `file-text`, `users`, `braces`, `folder-open`, `github`, `notebook-pen`, `smartphone`)
  - `<Visionneuse images={{ src: string; alt: string }[]} indexOuvert={number | null} onFermer onChanger />`
  - `<CadreTelephone src alt largeur={number} />`
  - `<LecteurVideo src affiche duree="1 min 55" />` : si la vidéo ne charge pas (`onError`), garde l'affiche et affiche « Vidéo non copiée sur ce poste : lancer `npm run medias`. »
  - `<GrandChiffre valeur={number} legende={string} />` (comptage 900 ms au premier affichage)

- [ ] **Étape 1 : écrire les composants** selon la SPEC §5.0, §6 et §12 (anneau : piste `#121315`, arc vert puis jaune, trait 4 px à 40, 5 px à 48, 8 px à 96 ; visionneuse : Échap, flèches, focus piégé, `role="dialog"`, `aria-modal`).
- [ ] **Étape 2 : todo et commit** `Tableau de bord : composants communs`.

### Task 6 : Vue d'ensemble

**Files:**
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes : `projet`, `maillons`, `etatMaillon`, `tachesDuMaillon`, `compterTaches`, `avancees` ; composants de la tâche 5.

- [ ] **Étape 1 : quatre blocs de la SPEC §5.2**, textes mot pour mot ; anneau d'un maillon = `compterTaches(tachesDuMaillon(m))` ; clic sur une ligne → `/equipes#equipe-n` (première équipe du maillon) ; « Voir la chaîne » défile vers `#chaine`.
- [ ] **Étape 2 : todo et commit** `Tableau de bord : vue d'ensemble`.

### Task 7 : Le projet et l'architecture

**Files:**
- Create: `src/app/projet/page.tsx`, `src/app/architecture/page.tsx`

- [ ] **Étape 1 : `/projet`** selon la SPEC §5.3 (volet local des deux scénarios, visionneuse au clic).
- [ ] **Étape 2 : `/architecture`** selon la SPEC §5.4 (chaîne horizontale puis verticale sous 1024 px, tableau des sept messages, quatre principes, quatre colonnes de technologies).
- [ ] **Étape 3 : todo et commit** `Tableau de bord : projet et architecture`.

### Task 8 : Équipes

**Files:**
- Create: `src/app/equipes/page.tsx`, `src/components/equipes/ligne-equipe.tsx`, `src/components/equipes/accordeon-equipes.tsx`

**Interfaces:**
- Produces : `<AccordeonEquipes sousEquipes={SousEquipe[]} />` (client) : une ligne ouverte à la fois ; lit `location.hash` au montage et à `hashchange` (`#equipe-n` ouvre la ligne n et y défile) ; écrit le hash à l'ouverture (`history.replaceState`).

- [ ] **Étape 1 : page et accordéon** selon la SPEC §5.5, anneau = `compterTaches(e.taches)` et libellé « n sur m tâches » ; initiales (première lettre du prénom et du nom) si `photo` est `null` ; « Travail hors dépôt » si `commits` est `null` ; lien « Voir sa branche » vers `https://github.com/Kaaramo/lifewise/tree/<branche>`.
- [ ] **Étape 2 : todo et commit** `Tableau de bord : équipes`.

### Task 9 : Résultats, application mobile, avancement, ressources

**Files:**
- Create: `src/app/resultats/page.tsx`, `src/app/application/page.tsx`, `src/components/application/galerie-ecrans.tsx`, `src/app/avancement/page.tsx`, `src/components/avancement/frise.tsx`, `src/app/ressources/page.tsx`

- [ ] **Étape 1 : `/resultats`** selon la SPEC §5.6, volet `parametre="volet"` (`vision`, `decision`, `data`) dans `Suspense`.
- [ ] **Étape 2 : `/application`** selon la SPEC §5.7 : volet local des quatre parcours ; `<GalerieEcrans ecrans={Ecran[]} />` (client) ouvre la visionneuse sur les treize écrans dans l'ordre.
- [ ] **Étape 3 : `/avancement`** selon la SPEC §5.8 : frise à six colonnes, repère « Cette semaine » placé sur S3 (semaine du 8 au 14/12, calculé depuis `projet.dateEtat`), tableau des douze livrables, difficultés et prochaines étapes.
- [ ] **Étape 4 : `/ressources`** selon la SPEC §5.9 ; la vidéo est le seul lien principal.
- [ ] **Étape 5 : todo et commit** `Tableau de bord : résultats, application, avancement, ressources`.

### Task 10 : README, journal, suivi

**Files:**
- Create: `05-application-web/code/README.md`, `05-application-web/documents/journal-des-decisions.md`
- Modify: `05-application-web/README.md`, `05-application-web/tasks/todo.md`

- [ ] **Étape 1 : README du code** : `npm install`, `npm run medias`, `npm run dev`, où changer un état (`src/contenu/equipes.ts`), comment ajouter une ressource ; la vidéo n'est pas dans Git.
- [ ] **Étape 2 : journal des décisions** : l'état d'un maillon déduit de ses tâches (écart à la SPEC §9), le gris inactif réservé aux points et traits (contraste mesuré), Ollama retenu pour les essais, tout autre écart constaté pendant le lot.
- [ ] **Étape 3 : todo et commit** `Tableau de bord : README et journal des décisions`.

### Task 11 : Vérification d'un bloc

**Files:**
- Create: `05-application-web/code/outils/capturer.mjs`, `05-application-web/documents/preuves/journal.md`, `05-application-web/documents/preuves/captures/*.png`

- [ ] **Étape 1 : mesurer le poste** (mémoire libre, disque) ; s'ils manquent, s'arrêter et donner les chiffres à Karamo.
- [ ] **Étape 2 : lancer `npm run dev`** et vérifier que le contenu se charge sans erreur de schéma ni de média.
  Expected : la page `/` répond 200, aucune erreur dans la console du serveur ni du navigateur.
- [ ] **Étape 3 : capturer** les huit onglets à 1440 × 900 (pleine page) et 390 × 844, plus les états : feuille de menu ouverte, ligne Vision ouverte, trois volets de Résultats, visionneuse ouverte, `prefers-reduced-motion`.
  Expected : 30 captures environ dans `documents/preuves/captures/`, aucune erreur de page.
- [ ] **Étape 4 : mesurer** la hauteur de chaque onglet (≤ 1 800 px à 1440), l'absence de défilement horizontal à 390 (`scrollWidth === clientWidth`), les couleurs calculées présentes dans la page (uniquement celles de la charte), aucun texte sous 12 px.
- [ ] **Étape 5 : Review Focus** : `/equipes#equipe-3` chargé à froid ; `/resultats?volet=xyz` ; initiales d'Amine Sbah ; vidéo renommée puis remise ; 390 px sur `/resultats?volet=decision` et `/avancement`.
- [ ] **Étape 6 : liens** : ouvrir les douze ressources une par une ; les liens internes répondent 200, les externes ouvrent la bonne pièce.
- [ ] **Étape 7 : relecture à taille réelle**, composant par composant, contre la SPEC §17 et les esquisses validées ; corriger à la racine, recapturer ce qui a changé.
- [ ] **Étape 8 : consigner** résultats, captures et ce qui n'est pas prouvé dans `documents/preuves/journal.md` ; todo ; commit `Tableau de bord : vérification et preuves`.
