# Rapport Vision : ce qui est fait et ce qu'il te reste

Salut Yasser. Ce fichier résume l'état du rapport de la partie Vision, ce que tu dois rédiger et les règles à suivre pour que tout reste cohérent.

## 1. Ce qui est déjà fait

Nos 4 chapitres sont dans `03-vision/rapport/` (`chapitre-2.tex` à `chapitre-5.tex`). Le rapport principal les inclut automatiquement.

**Chapitre 2 : état de l'art (terminé)**
- La détection d'objets et les mesures (précision, rappel, F1, objets inventés).
- YOLO et la détection à vocabulaire ouvert (YOLO-World).
- Les VLM (LLaVA, Moondream2) et leurs limites.
- Le choix entre processeur, GPU et cloud, avec la quantification.
- Un tableau qui compare les trois modèles candidats.

**Chapitre 3 : conception (terminé)**
- Le schéma de la chaîne : caméras, prétraitement (entrée), module de vision, message `vision.objects` (sortie), décision.
- Les 4 étapes internes du module : préparation de l'image, modèle, contrôle du format, seuil.
- La gestion de la confiance.
- Le lieu d'exécution : le Raspberry Pi sert de relais et le modèle tourne sur GPU dans le cloud. Le contrat ne change pas.

**Chapitre 4 : réalisation (partie processeur terminée)**
- Les réglages communs aux trois modèles.
- La machine de test (Intel Core i5 de 8e génération, sans GPU) et les 20 images.
- Le protocole 1, ses défauts, et les corrections du protocole 2.
- Le tableau des mesures matérielles sur processeur (temps, mémoire, CPU, JSON valide).

**Chapitre 5 : évaluation (partie processeur terminée)**
- Le protocole d'évaluation : 60 cas, seuil 0,50, référence « toujours keys ».
- Le tableau des résultats et la figure temps contre F1.
- Les résultats par condition d'image.
- L'analyse des erreurs, avec 4 exemples réels.
- Le bilan : sur processeur, aucun modèle n'est à la fois rapide et juste. Cela justifie ta partie GPU.

## 2. Ce que tu dois rédiger

Il y a 4 encadrés « à rédiger » à ton nom. Remplace chaque commande `\aRediger{...}{...}` par ton texte.

| Fichier | Section | Contenu attendu |
|---|---|---|
| `chapitre-4.tex` | Expérimentation sur GPU | La machine GPU (carte, mémoire, pilote, système), les modèles et versions, les réglages qui changent. Un tableau de mesures au même format que celui du processeur. |
| `chapitre-4.tex` | Déploiement : relais et cloud | Ce que fait le Raspberry Pi, le service dans le cloud (hébergement, GPU, appel), le transfert des images, et comment tu tiens les 3 exigences du chapitre 3 (robustesse, 5 s de bout en bout, confidentialité). |
| `chapitre-5.tex` | Résultats sur GPU | Le même tableau de métriques que pour le processeur, puis les erreurs qui disparaissent et celles qui restent. |
| `chapitre-5.tex` | Comparaison et choix du modèle final | Processeur contre GPU (justesse et temps), le modèle retenu et pourquoi (qualité, temps, mémoire, coût du cloud, licence), le seuil final, les limites et la suite. |

## 3. Les consignes à suivre

**Pour que les résultats soient comparables**
- Utilise les **mêmes 20 images** : `03-vision/sample test/` (`img01` à `img20`).
- Utilise le **même prompt** : `documents/protocole2_prompt-systeme.md`.
- Garde les **mêmes deux tâches** et les mêmes réglages : température 0, seed 42, 300 tokens max, image de 1280 px max.
- Garde le **même format de sortie** que `documents/exploration_protocole2/reponses.jsonl`.
- Pour évaluer, relance `code/02_evaluation.ipynb` en changeant seulement `RESPONSES_PATH` vers ton fichier de réponses GPU. Les annotations (`documents/evaluation/annotations.csv`), le seuil 0,50 et la référence ne changent pas.
- Mesure le temps de bout en bout (transfert compris) pour vérifier la limite de 5 secondes.

**Les 3 exigences du cloud**
Au chapitre 3, j'ai proposé trois exigences : `inference_failed` en cas de panne réseau, 5 s de bout en bout, et des images chiffrées et non conservées. Si l'une d'elles ne tient pas avec ta solution, dis-le-moi et on corrige le chapitre 3.

**Rédaction LaTeX**
- Écris en français, avec des phrases simples et courtes.
- Écris les nombres avec la virgule : 0,59 et 7,7 s.
- Utilise les guillemets « », pas `\og`/`\fg`, qui ne fonctionnent pas dans ce rapport.
- N'utilise pas `\paragraph`, qui ajoute une numérotation bizarre. Pour un petit titre, utilise `\textbf{...}` en début de paragraphe.
- Mets tes figures dans `03-vision/rapport/figures/`. Utilise `\begin{figure}[H]`, avec une légende et un `\label{fig:vision-...}`.
- Préfixe les labels par `vision-` (par exemple `tab:vision-gpu-materiel`) pour éviter les conflits avec les autres équipes.
- Garde seulement les figures **utiles et lisibles**. Si une figure n'apporte rien, cite plutôt sa conclusion dans le texte.
- Pour une source web, ajoute-la dans `rapport/References.tex`, dans la section « Vision par ordinateur », avec un `\label{web:...}`. Cite-la ensuite dans le texte avec `~[\ref{web:...}]`.
- Ne modifie pas `rapport/LIFEWISE_Rapport.tex` ni les titres imposés par le professeur.

**Installer LaTeX (une seule fois)**
XeLaTeX est fourni avec MiKTeX. Dans un terminal Windows :
```
winget install MiKTeX.MiKTeX
```
Ferme et rouvre le terminal, puis installe la police du rapport (XCharter) :
```
miktex packages install xcharter
```
Les autres paquets manquants s'installent tout seuls à la première compilation (accepte si MiKTeX le demande).

**Compiler pour vérifier**
Depuis le dossier `rapport/`, lance deux fois :
```
xelatex -interaction=nonstopmode LIFEWISE_Rapport.tex
```
Dans VS Code (extension LaTeX Workshop), choisis une recette **XeLaTeX** : avec pdfLaTeX, la compilation échoue (erreur `fontspec`).

**Deux points à ne pas oublier**
- Le principe « Exécution locale » de la coordination (section 3.1.2) contredit le choix du cloud. Karamo doit le mettre à jour, pense à lui rappeler.
- Le prompt n'est pas en annexe : le chapitre 3 renvoie vers le fichier du dépôt. Si tu changes de prompt pour le GPU, mets à jour ce chemin.

Si tu as un doute, écris-moi avant de modifier un chapitre déjà terminé.
