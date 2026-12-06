# Application mobile LIFEWISE : plan d'implémentation

> **Pour l'exécution :** suivre les tâches dans l'ordre ; cases à cocher (`- [ ]`). Cycle adapté aux règles du
> projet : chaque tâche écrit son code **et** ses tests, est marquée « écrite, non testée » dans
> `06-application-mobile/tasks/todo.md`, puis commitée. Aucun test n'est lancé tâche par tâche : la tâche 16 lance la
> vérification d'un seul bloc (types, linter, tests, rendu, essai sur téléphone).

**Objectif :** livrer l'application Expo des treize écrans validés, qui reçoit l'alerte de départ, renvoie la réponse,
montre l'historique et sert la démonstration (laboratoire vision, téléphone qui joue le boîtier).

**Architecture :** Expo Router pour les écrans, un module `lib/` sans interface (contrat, API, écoute, file des
réponses, heures, géométrie) testé à part, des composants de présentation fins. Toutes les données passent par une
interface `ApiLifewise` à deux implémentations : HTTP vers le serveur local, et démo en mémoire (scénario pilote) pour
travailler et tester sans backend.

**Pile :** Expo SDK 58 (modèle `default`), TypeScript strict, Expo Router, expo-camera, expo-notifications,
expo-secure-store, AsyncStorage, react-native-svg, react-native-reanimated, Zod, lucide-react-native, polices
`@expo-google-fonts`, Jest (`jest-expo`) et `@testing-library/react-native`.

**Spec :** `06-application-mobile/documents/SPEC-Application-mobile.md` et
`06-application-mobile/documents/USER-STORIES-Application-mobile.md`. Maquettes : canevas Claude Design
« LIFEWISE · Application mobile » et exports `Application mobile/Écrans/` de l'espace de coordination.

## Global Constraints

- Toutes les commandes et le code vivent dans `06-application-mobile/code/`, sur la branche `karamo-sylla` ; jamais de poussée sans demande écrite de Karamo.
- Couleurs : uniquement celles du §5.0 de la SPEC (`#0A0A0B`, `#17181A`, `#2A2C30`, `#F4F4F2`, `#8B8F96`, `#5E6269`, `#FF7A1A`, `#2BD67B`, `#FFC233`, `#FF3B4E`, voiles `#2BD67B24`, `#FFC23329`, `#FF3B4E2B`, piste d'anneau `#121315`).
- Polices : Figtree 300/400/600/700, Barlow 500/600, Barlow Condensed 700 ; aucun texte sous 12 px (surtitres et onglets), 13 px pour tout autre texte.
- Un seul bouton principal orange par écran.
- Tous les textes de l'interface dans `src/textes.ts`, en français, sans tiret cadratin ; jamais « oublié », « perdu », « surveillance ».
- Un état est toujours écrit en toutes lettres à côté de sa couleur.
- Messages du contrat validés par Zod avant usage ; un message invalide est ignoré, jamais affiché.
- Aucune image conservée sur le téléphone ; tout reste sur le réseau local, aucun service en ligne.
- TypeScript strict, aucun `any`.
- Valeurs JSON du contrat en anglais (`phone`, `keys`, `wallet`, `remind_5min`, `confirm`, `ignore`).
- Heures affichées dans le fuseau du téléphone (`08:31`), phrases de synthèse au format `8 h 30`.

## Review Focus

- **Réponse donnée hors réseau ou application tuée** : la réponse doit repartir au retour du réseau avec le même `id`, une seule fois. Test ajouté à la tâche 5.
- **Décision malformée** (alerte sans objet, `insufficient_data` avec `alert: true`, champ inconnu) : ignorée sans plantage ni notification. Tests ajoutés aux tâches 2 et 9.
- **Fuseau horaire** : le contrat est en UTC, l'utilisateur vit au Maroc (UTC+1, UTC+0 pendant le ramadan) ; `08:31Z` s'affiche selon le fuseau du téléphone. Test ajouté à la tâche 1.
- **Serveur de vision lent** : le direct ne doit jamais empiler les requêtes ; une seule en vol. Test ajouté à la tâche 14.
- **Petit écran (360 px) et texte agrandi** : l'anneau passe à 208 px, rien n'est tronqué. Test ajouté à la tâche 7.

---

### Task 1 : Socle Expo, thème, textes et heures

**Files:**
- Create: `06-application-mobile/code/` (projet Expo), `src/theme/couleurs.ts`, `src/theme/typo.ts`, `src/theme/espaces.ts`, `src/textes.ts`, `src/lib/heures.ts`
- Modify: `app.json` (nom « LIFEWISE », orientation `portrait`, `userInterfaceStyle: "dark"`, icône `assets/icone.png` copiée de `Marque/Logo/Icones/icone-1024.png`, `extra` du §16 de la SPEC), `package.json` (`"jest": {"preset": "jest-expo"}`, scripts `test`, `typecheck`, `lint`)
- Test: `__tests__/theme.test.ts`, `__tests__/heures.test.ts`

**Interfaces:**
- Produces: `couleurs` (objet des jetons §5.0, clés `fond`, `surface`, `filet`, `texte`, `texteSecondaire`, `inactif`, `marque`, `surMarque`, `vu`, `aVerifier`, `nonRepere`, `voileVu`, `voileAVerifier`, `voileNonRepere`, `pisteAnneau`) ; `typo` (styles `grandChiffre`, `heure`, `titreEcran`, `titreAlerte`, `titreLigne`, `texte`, `texteSecondaire`, `surtitre`, `onglet`) ; `espaces` (`marge: 20`, `haut: 28`, `rayonCarte: 16`) ; `textes` (objet par écran) ; `heureLocale(isoUtc: string): string` ; `heureSynthese(hhmm: string): string` ; `jourCourt(iso: string): string`.

- [ ] **Step 1 : créer le projet** : `npx create-expo-app@latest code --template default` dans `06-application-mobile/`, choisir le SDK 58, puis `npm run reset-project` s'il existe (sinon supprimer les écrans et composants d'exemple). Installer les dépendances du §19 de la SPEC avec `npx expo install` et `npx expo install jest-expo jest @types/jest --dev`.
- [ ] **Step 2 : écrire les tests**

```ts
test('jetons de la charte', () => {
  expect(couleurs.fond).toBe('#0A0A0B'); expect(couleurs.marque).toBe('#FF7A1A');
  expect(couleurs.nonRepere).toBe('#FF3B4E'); expect(couleurs.pisteAnneau).toBe('#121315');
});
test('aucun texte sous 13 px hors surtitre et onglet', () => {
  for (const [nom, s] of Object.entries(typo)) if (!['surtitre', 'onglet'].includes(nom)) expect(s.fontSize).toBeGreaterThanOrEqual(13);
});
test('aucun mot interdit dans les textes', () => {
  expect(JSON.stringify(textes)).not.toMatch(/oublié|perdu|surveillance|—/i);
});
test('heure locale au Maroc', () => { process.env.TZ = 'Africa/Casablanca'; expect(heureLocale('2026-12-07T07:31:00Z')).toBe('08:31'); });
test('heure de synthèse', () => { expect(heureSynthese('08:30')).toBe('8 h 30'); expect(heureSynthese('10:05')).toBe('10 h 05'); });
```

- [ ] **Step 3 : implémenter** les fichiers de thème (valeurs exactes du §5.0), `textes.ts` (tous les textes des §5.1 à §5.13, regroupés par écran), `heures.ts` (`Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })`), chargement des polices dans `app/_layout.tsx` avant `SplashScreen.hideAsync()`.
- [ ] **Step 4 : marquer « écrite, non testée »** dans `06-application-mobile/tasks/todo.md`.
- [ ] **Step 5 : commit** `mobile : socle Expo, thème de la charte, textes et heures`.

### Task 2 : Contrat et formes de données

**Files:**
- Create: `src/lib/contrat/schemas.ts`, `src/lib/contrat/fixtures.ts` (messages d'exemple du contrat)
- Test: `__tests__/contrat.test.ts`

**Interfaces:**
- Produces: les schémas et types du §9 de la SPEC (`decisionSchema`, `reponseUtilisateurSchema`, `imageCaptureeSchema`, `codeLiaisonSchema`, `adresseServeurSchema`, `questionSchema`, `reponseQuestionSchema`, `analyseVisionSchema`, types `Decision`, `ReponseUtilisateur`, `ImageCapturee`, `AnalyseVision`, `ReponseQuestion`, `Label`, `Action`) ; plus, décidés ici :
  - `type EtatObjet = 'vu' | 'a_verifier' | 'non_repere'`
  - `etatServeurSchema` : `{ collecte: 'active' | 'pause' | 'arretee', pause_jusqua: string | null, objets_suivis: Label[], decision_du_jour: Decision | null, observations: { label: Label, etat: EtatObjet }[], rendez_vous: { titre: string, heure: string } | null }`
  - `reglagesSchema` : `{ consentements: { camera: boolean, capteurs: boolean, agenda: boolean, habitudes: boolean, horodatage: string }, conservation: 'jamais' | '24h' | '7j', objets: Label[], plage: { debut: string, fin: string, jours: number[] }, frequence: 'chaque_depart' | 'si_rendez_vous', collecte_active: boolean, pause_jusqua: string | null }`
  - `alertePasseeSchema` : `{ decision: Decision, reponse: Action | null, repondue_a: string | null }`
  - `historiqueSchema` : `{ jours: { date: string, depart: string | null, etat: EtatObjet | null }[], habitude: string | null, evenements: { id: string, heure: string, titre: string, detail: string, etat: EtatObjet | 'neutre' }[] }`

- [ ] **Step 1 : écrire les tests**

```ts
test('la décision du contrat est valide', () => expect(decisionSchema.safeParse(fixtures.decision).success).toBe(true));
test('alerte sans objet refusée', () => expect(decisionSchema.safeParse({ ...fixtures.decision, missing_objects: [] }).success).toBe(false));
test('données insuffisantes avec alerte refusées', () => expect(decisionSchema.safeParse({ ...fixtures.decision, status: 'insufficient_data' }).success).toBe(false));
test('confirm accepté', () => expect(reponseUtilisateurSchema.safeParse({ ...fixtures.reponse, action: 'confirm' }).success).toBe(true));
test('code de 5 chiffres refusé', () => expect(codeLiaisonSchema.safeParse({ code: '48291' }).success).toBe(false));
test('adresse sans schéma refusée', () => expect(adresseServeurSchema.safeParse({ adresse: '192.168.0' }).success).toBe(false));
test('image du téléphone', () => expect(imageCaptureeSchema.safeParse(fixtures.imageTelephone).success).toBe(true));
```

- [ ] **Step 2 : implémenter** les schémas (copie du §9, plus les quatre formes ci-dessus) et `fixtures.ts` à partir des exemples de `docs/contrat-interface.md`.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : schémas du contrat et formes de données`.

### Task 3 : Stockage local et aiguillage

**Files:**
- Create: `src/lib/stockage.ts`, `src/lib/aiguillage.ts`, `app/index.tsx`
- Test: `__tests__/aiguillage.test.ts`

**Interfaces:**
- Consumes: `reglagesSchema` (tâche 2) pour le type `Consentements`.
- Produces: `type Role = 'utilisateur' | 'camera'` ; `interface EtatLocal { role: Role | null; consentements: Consentements | null; jeton: string | null; serveur: string | null }` ; `lireEtatLocal(): Promise<EtatLocal>` ; `enregistrerRole(r: Role)`, `enregistrerConsentements(c: Consentements)`, `enregistrerLiaison(serveur: string, jeton: string)`, `oublierLiaison()` ; `destinationDemarrage(e: EtatLocal): '/bienvenue' | '/consentement' | '/relier' | '/relier?role=camera' | '/(onglets)/accueil' | '/camera-boitier'`. Jeton dans `expo-secure-store` (clé `lifewise.jeton`), le reste dans AsyncStorage (clés `lifewise.*`).

- [ ] **Step 1 : écrire les tests** (une ligne par cas du tableau §7 de la SPEC)

```ts
test.each([
  [{ role: null, consentements: null, jeton: null, serveur: null }, '/bienvenue'],
  [{ role: 'utilisateur', consentements: null, jeton: null, serveur: null }, '/consentement'],
  [{ role: 'utilisateur', consentements: C, jeton: null, serveur: null }, '/relier'],
  [{ role: 'utilisateur', consentements: C, jeton: 'j', serveur: 's' }, '/(onglets)/accueil'],
  [{ role: 'camera', consentements: null, jeton: null, serveur: null }, '/relier?role=camera'],
  [{ role: 'camera', consentements: null, jeton: 'j', serveur: 's' }, '/camera-boitier'],
])('aiguillage %#', (etat, attendu) => expect(destinationDemarrage(etat as EtatLocal)).toBe(attendu));
```

- [ ] **Step 2 : implémenter**, `app/index.tsx` lit l'état et fait `<Redirect href={destinationDemarrage(etat)} />`.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : stockage local et aiguillage au démarrage`.

### Task 4 : Client API, HTTP et démo

**Files:**
- Create: `src/lib/api/types.ts`, `src/lib/api/http.ts`, `src/lib/api/demo.ts`, `src/lib/api/index.ts`, `src/lib/demo/donnees.ts`
- Test: `__tests__/api-http.test.ts`, `__tests__/api-demo.test.ts`

**Interfaces:**
- Consumes: schémas et types de la tâche 2 ; `lireEtatLocal`, `oublierLiaison` (tâche 3).
- Produces: `class ErreurApi extends Error { code: 'injoignable' | 'delai' | 'non_autorise' | 'code_refuse' | 'invalide' | 'indisponible' }` ; `interface ApiLifewise` avec : `sante(): Promise<boolean>`, `relier(code: string, role: Role): Promise<{ jeton: string; nomBoitier: string }>`, `etat(): Promise<EtatServeur>`, `alertesEnAttente(): Promise<Decision[]>`, `alertes(jours: number): Promise<AlertePassee[]>`, `repondre(m: ReponseUtilisateur): Promise<void>`, `historique(jours: number): Promise<Historique>`, `reglages(): Promise<Reglages>`, `modifierReglages(p: Partial<Reglages>): Promise<Reglages>`, `effacerHistorique(): Promise<void>`, `corriger(observationId: string, c: { label: Label; present: boolean }[]): Promise<void>`, `question(q: string): Promise<ReponseQuestion>`, `envoyerImage(uri: string, m: ImageCapturee): Promise<{ personne?: number; porteOuverte?: boolean }>`, `analyser(uri: string, modele: AnalyseVision['modele']): Promise<AnalyseVision>` ; `api(): ApiLifewise` (choisit `demo` si `extra.modeDemo`, sinon `http`). Routes et délais : §10.1 et §10.2 de la SPEC (5 s par défaut, 10 s images et direct, 150 s photo, 20 s question).

- [ ] **Step 1 : écrire les tests** (`fetch` simulé)

```ts
test('réseau coupé', async () => { mockFetchRejet(); await expect(http.sante()).resolves.toBe(false); await expect(http.etat()).rejects.toMatchObject({ code: 'injoignable' }); });
test('délai dépassé', async () => { mockFetchLent(6000); await expect(http.etat()).rejects.toMatchObject({ code: 'delai' }); });
test('401 oublie la liaison', async () => { mockFetch(401); await expect(http.etat()).rejects.toMatchObject({ code: 'non_autorise' }); expect(oublierLiaison).toHaveBeenCalled(); });
test('code refusé à la liaison', async () => { mockFetch(401); await expect(http.relier('000000', 'utilisateur')).rejects.toMatchObject({ code: 'code_refuse' }); });
test('réponse hors schéma', async () => { mockFetch(200, { collecte: 'bizarre' }); await expect(http.etat()).rejects.toMatchObject({ code: 'invalide' }); });
test('503 vision', async () => { mockFetch(503); await expect(http.analyser('f', 'llava-7b')).rejects.toMatchObject({ code: 'indisponible' }); });
test('démo : scénario pilote', async () => { const e = await demo.etat(); expect(e.decision_du_jour?.missing_objects).toEqual(['wallet']); });
```

- [ ] **Step 2 : implémenter** `http.ts` (`fetch` + `AbortController`, en-tête `Authorization: Bearer`, validation Zod de chaque réponse), `demo.ts` (données du scénario pilote des maquettes : départ 08:31, portefeuille non repéré, rendez-vous à la banque 10:00, semaine de l'historique), `index.ts`.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : client API local et mode démo`.

### Task 5 : Réponses et file hors réseau

**Files:**
- Create: `src/lib/reponses.ts`
- Test: `__tests__/reponses.test.ts`

**Interfaces:**
- Consumes: `api()` (tâche 4), `reponseUtilisateurSchema` (tâche 2).
- Produces: `construireReponse(d: Decision, a: Action, maintenant?: Date): ReponseUtilisateur` (id `uuid` v4 via `expo-crypto`, `source: 'mobile'`) ; `repondre(d: Decision, a: Action): Promise<'envoyee' | 'en_file'>` ; `viderFile(): Promise<number>` (renvoie les réponses en attente, retourne le nombre envoyé) ; `estRepondue(decisionId: string): Promise<boolean>`. File persistée dans AsyncStorage (`lifewise.file_reponses`).

- [ ] **Step 1 : écrire les tests**

```ts
test('message conforme', () => expect(reponseUtilisateurSchema.safeParse(construireReponse(fixtures.decision, 'confirm')).success).toBe(true));
test('hors réseau : mise en file', async () => { apiRejette('injoignable'); expect(await repondre(fixtures.decision, 'ignore')).toBe('en_file'); });
test('renvoi avec le même id, une seule fois', async () => {
  apiRejette('injoignable'); await repondre(fixtures.decision, 'remind_5min'); const id = (await fileLue())[0].id;
  apiAccepte(); expect(await viderFile()).toBe(1); expect(dernierEnvoi().id).toBe(id); expect(await viderFile()).toBe(0);
});
test('déjà répondue', async () => { apiAccepte(); await repondre(fixtures.decision, 'confirm'); expect(await estRepondue(fixtures.decision.id)).toBe(true); });
```

- [ ] **Step 2 : implémenter**, `viderFile` appelé au démarrage et au retour du réseau (`@react-native-community/netinfo`).
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : réponses aux alertes et file hors réseau`.

### Task 6 : Composants de base

**Files:**
- Create: `src/components/ecran.tsx`, `surtitre.tsx`, `titre-ecran.tsx`, `bouton.tsx`, `pastille-etat.tsx`, `ligne.tsx`, `interrupteur.tsx`, `segment.tsx`, `piste-etapes.tsx`, `toast.tsx`, `squelette.tsx`, `pastille-vitree.tsx`, `frise.tsx`
- Test: `__tests__/composants.test.tsx`

**Interfaces:**
- Consumes: thème (tâche 1).
- Produces: `<Bouton genre="principal" | "secondaire" | "texte" chargement? desactive? onPress libelle />`, `<PastilleEtat etat={EtatObjet | 'neutre'} mot? />` (mot par défaut « Vu », « À vérifier », « Non repéré »), `<Ligne gauche droite? onPress? hauteur? />`, `<Interrupteur valeur onChange libelle />`, `<Segment options={{ cle: string; libelle: string }[]} valeur onChange />`, `<PisteEtapes n total />`, `afficherToast(texte: string)` + `<ToastHote />`, `<Squelette largeur hauteur rayon? />`, `<Frise etapes={{ heure: string; titre: string; detail: ReactNode; creux?: boolean }[]} />`. Dimensions et états : §5.0 de la SPEC.

- [ ] **Step 1 : écrire les tests**

```ts
test('la pastille écrit son état', () => { render(<PastilleEtat etat="non_repere" />); expect(screen.getByText('Non repéré')).toBeTruthy(); });
test('bouton en chargement désactivé', () => { const f = jest.fn(); render(<Bouton libelle="Relier ce boîtier" chargement onPress={f} />); fireEvent.press(screen.getByRole('button')); expect(f).not.toHaveBeenCalled(); });
test('interrupteur accessible', () => { render(<Interrupteur valeur libelle="Caméra de l'entrée" onChange={() => {}} />); expect(screen.getByRole('switch', { name: "Caméra de l'entrée" })).toBeTruthy(); });
test('piste : surtitre', () => { render(<PisteEtapes n={1} total={2} />); expect(screen.getByText('ÉTAPE 1 SUR 2')).toBeTruthy(); });
```

- [ ] **Step 2 : implémenter** selon le §5.0 et les animations du §12 (Reanimated ; `useReducedMotion` coupe les boucles).
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : composants de base de la charte`.

### Task 7 : Anneau de vérification

**Files:**
- Create: `src/lib/anneau.ts`, `src/components/anneau.tsx`, `src/components/mini-anneau.tsx`
- Test: `__tests__/anneau.test.ts`

**Interfaces:**
- Consumes: `EtatObjet` (tâche 2), thème.
- Produces: `couleursAnneau(objets: { etat: EtatObjet }[]): string[]` (trois couleurs : arcs allumés à la couleur du moins sûr, ordre non_repere > a_verifier > vu, éteints `#2A2C30`) ; `compteVus(objets): { vus: number; suivis: number }` ; `tailleAnneau(largeurEcran: number): number` (208 sous 390 px, 232 sinon) ; `<Anneau taille couleurs centre />` (arcs de §5.0 : chemins `M137.4 21.5 A100 100 0 0 1 214 154.2`, `M196.6 184.3 A100 100 0 0 1 43.4 184.3`, `M26 154.2 A100 100 0 0 1 102.6 21.5`, viewBox 240, trait 14, piste `#121315` 30) ; `<MiniAnneau couleur />`.

- [ ] **Step 1 : écrire les tests**

```ts
test('le moins sûr colore les arcs', () => expect(couleursAnneau([{ etat: 'vu' }, { etat: 'vu' }, { etat: 'non_repere' }])).toEqual(['#FF3B4E', '#FF3B4E', '#2A2C30']));
test('tous vus', () => expect(couleursAnneau([{ etat: 'vu' }, { etat: 'vu' }, { etat: 'vu' }])).toEqual(['#2BD67B', '#2BD67B', '#2BD67B']));
test('à vérifier compte comme vu mais colore en jaune', () => expect(couleursAnneau([{ etat: 'vu' }, { etat: 'a_verifier' }, { etat: 'vu' }])).toEqual(['#FFC233', '#FFC233', '#FFC233']));
test('compte', () => expect(compteVus([{ etat: 'vu' }, { etat: 'vu' }, { etat: 'non_repere' }])).toEqual({ vus: 2, suivis: 3 }));
test('petit écran', () => { expect(tailleAnneau(360)).toBe(208); expect(tailleAnneau(390)).toBe(232); });
```

- [ ] **Step 2 : implémenter** avec `react-native-svg` ; transitions de couleur et tracé du §12.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : anneau de vérification`.

### Task 8 : Parcours d'entrée

**Files:**
- Create: `app/_layout.tsx` (pile racine), `app/bienvenue.tsx`, `app/consentement.tsx`, `app/relier.tsx`, `src/components/champ-code.tsx`
- Test: `__tests__/entree.test.tsx`

**Interfaces:**
- Consumes: composants (6), stockage (3), `api().sante`, `api().relier`, `api().modifierReglages` (4), `textes` (1).
- Produces: `<ChampCode valeur onChange erreur? />` (6 cases, chiffres seuls, collage).

- [ ] **Step 1 : écrire les tests**

```ts
test('« Mon téléphone » par défaut', () => { render(<Bienvenue />); expect(screen.getByRole('radio', { name: /Mon téléphone/, checked: true })).toBeTruthy(); });
test('habitudes éteintes par défaut', () => { render(<Consentement />); expect(screen.getByRole('switch', { name: 'Habitudes de la semaine', checked: false })).toBeTruthy(); });
test('bouton inactif avant 6 chiffres', () => { render(<Relier />); saisirCode('48291'); expect(screen.getByRole('button', { name: 'Relier ce boîtier' })).toBeDisabled(); });
test('code refusé', async () => { apiRejette('code_refuse'); render(<Relier />); saisirCode('000000'); appuyer('Relier ce boîtier'); expect(await screen.findByText('Ce code ne correspond pas. Vérifiez l\'écran du boîtier.')).toBeTruthy(); });
test('aucun boîtier après 5 s', async () => { jest.useFakeTimers(); apiSante(false); render(<Relier />); jest.advanceTimersByTime(5000); expect(await screen.findByText('Aucun boîtier trouvé sur ce réseau.')).toBeTruthy(); });
```

- [ ] **Step 2 : implémenter** les trois écrans selon §5.1 à §5.3 ; ligne Bluetooth rendue seulement si `extra.BLUETOOTH_LIAISON` ; après liaison, demande de permission de notification (§8) puis `router.replace`.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : parcours d'entrée (rôle, consentement, liaison)`.

### Task 9 : Écoute des alertes et notifications

**Files:**
- Create: `src/lib/alertes/ecoute.ts`, `src/lib/notifications/index.ts`, `src/lib/alertes/magasin.ts`
- Modify: `app/_layout.tsx` (catégorie au démarrage, écouteur de réponse, `getLastNotificationResponseAsync` au lancement)
- Test: `__tests__/ecoute.test.ts`, `__tests__/notifications.test.ts`

**Interfaces:**
- Consumes: `api()` (4), `repondre` (5), `decisionSchema` (2), `heureLocale` (1).
- Produces: `contenuNotification(d: Decision, rdv: { heure: string } | null): { title: string; body: string; categoryIdentifier: 'alerte_depart'; data: { decisionId: string } }` ; `enregistrerCategorie(): Promise<void>` (actions `remind_5min`, `confirm`, `ignore`, `opensAppToForeground: false`) ; `demarrerEcoute(rappel: (etat: EtatConnexion) => void): () => void` avec `type EtatConnexion = 'joignable' | 'injoignable'` ; `useAlertes(): { enAttente: Decision[]; connexion: EtatConnexion }` (magasin partagé par les écrans). Intervalle 2 s, 1 s pendant 60 s après `accelerer()`.

- [ ] **Step 1 : écrire les tests**

```ts
test('texte de notification', () => expect(contenuNotification(fixtures.decision, { heure: '10:00' })).toMatchObject({ title: 'Pensez à vérifier votre portefeuille', body: "Rendez-vous à 10:00. Il n'apparaît pas dans le champ de la caméra." }));
test('plusieurs objets', () => expect(contenuNotification({ ...fixtures.decision, missing_objects: ['wallet', 'keys'] }, null).body).toBe("Ils n'apparaissent pas dans le champ de la caméra."));
test('une seule notification par décision', async () => { apiAlertes([fixtures.decision]); await tic(); await tic(); expect(scheduleNotificationAsync).toHaveBeenCalledTimes(1); });
test('décision invalide ignorée', async () => { apiAlertes([{ ...fixtures.decision, missing_objects: [] }]); await tic(); expect(scheduleNotificationAsync).not.toHaveBeenCalled(); });
test('injoignable après trois échecs', async () => { const r = jest.fn(); apiRejette('injoignable'); demarrerEcoute(r); await tic(); await tic(); expect(r).not.toHaveBeenCalledWith('injoignable'); await tic(); expect(r).toHaveBeenCalledWith('injoignable'); });
```

- [ ] **Step 2 : implémenter** ; l'écoute tourne seulement au premier plan (`AppState`) ; réponse à une action de notification → `repondre(decision, actionIdentifier)` ; appui sur le corps → `/alertes/[id]`.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : écoute des alertes et notifications à trois actions`.

### Task 10 : Onglets et accueil

**Files:**
- Create: `app/(onglets)/_layout.tsx`, `app/(onglets)/accueil.tsx`, `src/components/pastille-collecte.tsx`, `src/lib/accueil.ts`
- Test: `__tests__/accueil.test.ts`

**Interfaces:**
- Consumes: `useAlertes` (9), `api().etat` (4), `<Anneau>`, `couleursAnneau`, `compteVus`, `tailleAnneau` (7), composants (6).
- Produces: `situationAccueil(e: EtatServeur, consentCamera: boolean): { surtitre: string; titre: string; phrase: string; anneau: 'objets' | 'eteint' | 'aucun' }` (tableau §5.4) ; `etatPastille(e: EtatServeur | null, connexion: EtatConnexion): { couleur: string; texte: string; anime: boolean }`.

- [ ] **Step 1 : écrire les tests**

```ts
test('un objet non repéré', () => expect(situationAccueil(etatPilote, true)).toMatchObject({ surtitre: 'DÉPART DÉTECTÉ À 08:31', titre: 'Avant de partir', phrase: "Le portefeuille n'apparaît pas dans le champ." }));
test('tous vus', () => expect(situationAccueil(etatTousVus, true).titre).toBe('Prêt à partir'));
test('aucun départ', () => expect(situationAccueil(etatSansDepart, true)).toMatchObject({ titre: 'Rien à signaler', anneau: 'eteint' }));
test('données insuffisantes', () => expect(situationAccueil(etatInsuffisant, true).titre).toBe('Image inexploitable'));
test('caméra coupée', () => expect(situationAccueil(etatPilote, false)).toMatchObject({ titre: 'La caméra est coupée', anneau: 'aucun' }));
test.each([['active', 'joignable', 'La caméra regarde l\'entrée'], ['pause', 'joignable', 'En pause jusqu\'à 18:00'], ['arretee', 'joignable', 'Collecte arrêtée'], ['active', 'injoignable', 'Boîtier injoignable']])
  ('pastille %s %s', (c, k, t) => expect(etatPastille({ ...etatPilote, collecte: c, pause_jusqua: '2026-12-07T17:00:00Z' } as EtatServeur, k as EtatConnexion).texte).toBe(t));
```

- [ ] **Step 2 : implémenter** la barre d'onglets (§5.0, icônes Lucide `House`, `Bell`, `ScanEye`, `Clock`, `SlidersHorizontal`) et l'accueil (§5.4, squelettes au chargement ; « Les notifications sont coupées. » et « Les activer » si la permission est refusée, §8).
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : onglets, accueil et indicateur de collecte`.

### Task 11 : Alertes et détail

**Files:**
- Create: `app/(onglets)/alertes.tsx`, `app/alertes/[id].tsx`, `src/components/feuille-correction.tsx`, `src/lib/issues.ts`
- Test: `__tests__/alertes.test.tsx`

**Interfaces:**
- Consumes: `useAlertes` (9), `api().alertes`, `api().corriger`, `api().etat` (4), `repondre`, `estRepondue` (5), `<Frise>`, `<Bouton>`, `afficherToast` (6).
- Produces: `issue(a: AlertePassee, maintenant: Date): { courte: string; phrase: string }` (tableau §5.6) ; `surtitreAlertes(n: number): string`.

- [ ] **Step 1 : écrire les tests**

```ts
test.each([['confirm', 'Vous l\'aviez'], ['ignore', 'Ignorée'], ['remind_5min', 'Rappel envoyé']])('issue %s', (a, t) => expect(issue({ decision: fixtures.decision, reponse: a as Action, repondue_a: '2026-12-07T07:33:00Z' }, new Date()).courte).toBe(t));
test('sans réponse après 30 min', () => expect(issue({ decision: fixtures.decision, reponse: null, repondue_a: null }, plus31min).courte).toBe('Sans réponse'));
test('surtitre', () => { expect(surtitreAlertes(0)).toBe('AUCUNE ALERTE EN ATTENTE'); expect(surtitreAlertes(1)).toBe('UNE ALERTE EN ATTENTE'); expect(surtitreAlertes(2)).toBe('2 ALERTES EN ATTENTE'); });
test('alerte répondue : plus de boutons', async () => { reponduAvec('ignore'); render(<DetailAlerte />); expect(await screen.findByText('Vous avez choisi d\'ignorer.')).toBeTruthy(); expect(screen.queryByText('Rappeler dans 5 min')).toBeNull(); });
test('sans rendez-vous, pas de troisième étape', async () => { etatSansRdv(); render(<DetailAlerte />); await screen.findByText('Départ détecté'); expect(screen.queryByText(/Rendez-vous/)).toBeNull(); });
```

- [ ] **Step 2 : implémenter** les deux écrans (§5.6, §5.7), toasts « Rappel prévu à {heure}. », « C'est noté. », « Alerte ignorée. », feuille de correction.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : liste des alertes, détail et correction`.

### Task 12 : Historique et questions

**Files:**
- Create: `app/(onglets)/historique.tsx`, `app/historique/demander.tsx`, `src/components/graphique-departs.tsx`
- Test: `__tests__/historique.test.tsx`

**Interfaces:**
- Consumes: `api().historique`, `api().question`, `api().reglages` (4), `<MiniAnneau>` (7), `questionSchema` (2), `heureSynthese` (1).
- Produces: `<GraphiqueDeparts serie repere="08:30" />` (position du point = (minutes − 20) / 25 sur l'axe 8:20 à 8:45, bornée à [0, 1]).

- [ ] **Step 1 : écrire les tests**

```ts
test('habitude masquée sous trois départs', async () => { historiqueAvec(2); render(<Historique />); await screen.findByText('Historique'); expect(screen.queryByText(/Départ habituel/)).toBeNull(); });
test('« Aucun » sans départ', async () => { historiquePilote(); render(<Historique />); expect((await screen.findAllByText('Aucun')).length).toBe(2); });
test('question trop courte', () => { render(<Demander />); saisir('Ok'); expect(screen.getByRole('button', { name: 'Envoyer' })).toBeDisabled(); });
test('ligne de certitude toujours présente', async () => { reponseQuestion({ certitude: 'moyenne', raison_certitude: 'samedi et dimanche, la caméra n\'a vu aucun départ.' }); render(<Demander />); envoyer('Comment se sont passés mes départs ?'); expect(await screen.findByText(/^Certitude moyenne :/)).toBeTruthy(); });
test('délai de 20 s', async () => { jest.useFakeTimers(); apiRejette('delai'); render(<Demander />); envoyer('Et le lundi ?'); expect(await screen.findByText('Je n\'ai pas pu répondre à temps. Réessayez dans un instant.')).toBeTruthy(); });
test('habitudes refusées', async () => { reglagesAvec({ habitudes: false }); render(<Demander />); expect(await screen.findByText('Les synthèses demandent l\'accès aux habitudes.')).toBeTruthy(); });
```

- [ ] **Step 2 : implémenter** selon §5.8 et §5.9.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : historique et questions à LIFEWISE`.

### Task 13 : Réglages et pause

**Files:**
- Create: `app/(onglets)/reglages.tsx`, `app/reglages/pause.tsx`, `src/lib/pause.ts`, `src/lib/reglages.ts`
- Test: `__tests__/reglages.test.ts`

**Interfaces:**
- Consumes: `api().reglages`, `api().modifierReglages`, `api().effacerHistorique` (4), composants (6), `heureLocale` (1).
- Produces: `finDePause(choix: 'heure' | 'soir' | 'demain', maintenant: Date, plage: Reglages['plage']): Date` ; `libelleFin(choix, fin: Date): string` (« 9:31 », « 18:00 », « demain 7:30 ») ; `modifierAvecRetour<K>(cle: K, valeur, courant): Promise<Reglages>` (remet l'ancienne valeur et affiche « Le réglage n'a pas pu être enregistré. » en cas d'échec).

- [ ] **Step 1 : écrire les tests**

```ts
const lundi831 = new Date('2026-12-07T08:31:00+01:00');
test('une heure', () => expect(libelleFin('heure', finDePause('heure', lundi831, plage))).toBe('9:31'));
test('le soir', () => expect(libelleFin('soir', finDePause('soir', lundi831, plage))).toBe('18:00'));
test('demain au début de la plage', () => expect(libelleFin('demain', finDePause('demain', lundi831, { debut: '07:30', fin: '09:30', jours: [1, 2, 3, 4, 5] }))).toBe('demain 7:30'));
test('retour à l\'ancienne valeur', async () => { apiRejette('injoignable'); const r = await modifierAvecRetour('conservation', '7j', reglagesPilote); expect(r.conservation).toBe('jamais'); expect(afficherToast).toHaveBeenCalledWith('Le réglage n\'a pas pu être enregistré.'); });
```

- [ ] **Step 2 : implémenter** les écrans (§5.10, §5.11), dialogues de confirmation (« Effacer tout l'historique ? », « Arrêter la collecte ? »), pause lancée à l'ouverture.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : réglages, pause et arrêt de la collecte`.

### Task 14 : Laboratoire vision

**Files:**
- Create: `app/(onglets)/vision.tsx`, `src/lib/vision/geometrie.ts`, `src/lib/vision/direct.ts`, `src/components/cadre-detection.tsx`
- Test: `__tests__/vision.test.ts`

**Interfaces:**
- Consumes: `api().analyser` (4), `analyseVisionSchema` (2), `<PastilleVitree>` (6).
- Produces: `versViseur(cadre: { x: number; y: number; l: number; h: number }, image: { l: number; h: number }, viseur: { l: number; h: number }): { gauche: number; haut: number; largeur: number; hauteur: number }` (recadrage `cover`) ; `formatDuree(ms: number): string` ; `formatScore(c: number): string` ; `analyserPhoto(uri: string, modele: AnalyseVision['modele']): Promise<AnalyseVision>` (réduit, envoie, supprime le fichier) ; `boucleDirect(capturer: () => Promise<string>, analyser: (uri: string) => Promise<AnalyseVision>, surResultat: (a: AnalyseVision) => void, intervalleMs = 700): { arreter(): void }` (une seule requête en vol).

- [ ] **Step 1 : écrire les tests**

```ts
test('recadrage cover', () => expect(versViseur({ x: 0.189, y: 0.645, l: 0.258, h: 0.128 }, { l: 900, h: 977 }, { l: 390, h: 476 })).toMatchObject({ gauche: expect.closeTo(58.7, 0), haut: expect.closeTo(307, 0) }));
test('durées', () => { expect(formatDuree(480)).toBe('0,5 s'); expect(formatDuree(9200)).toBe('9,2 s'); expect(formatDuree(92400)).toBe('92 s'); });
test('score', () => expect(formatScore(0.936)).toBe('94 %'));
test('une seule requête en vol', async () => {
  jest.useFakeTimers(); const lente = deferred<AnalyseVision>(); const analyser = jest.fn(() => lente.promise);
  boucleDirect(async () => 'f', analyser, () => {}); jest.advanceTimersByTime(3000); await flush();
  expect(analyser).toHaveBeenCalledTimes(1);
});
test('aucune image gardée', async () => { await analyserPhoto('file:///tmp/x.jpg', 'moondream2'); expect(FileSystem.deleteAsync).toHaveBeenCalledWith('file:///tmp/x.jpg', { idempotent: true }); });
```

- [ ] **Step 2 : implémenter** l'écran (§5.12) avec `CameraView` et `useCameraPermissions` d'`expo-camera` ; image réduite par `expo-image-manipulator` (640 px en direct, 1280 px en photo).
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : laboratoire vision (direct et photo)`.

### Task 15 : Rôle caméra du boîtier

**Files:**
- Create: `app/camera-boitier.tsx`, `src/lib/capture.ts`
- Test: `__tests__/capture.test.ts`

**Interfaces:**
- Consumes: `api().envoyerImage` (4), `imageCaptureeSchema` (2), `oublierLiaison`, `enregistrerRole` (3).
- Produces: `construireImageCapturee(p: { uri: string; largeur: number; hauteur: number; maintenant: Date }): ImageCapturee` (`source: 'phone'`, `event_id = 'evt_' + horodatage`, `image_path = 'phone/' + image_id + '.jpg'`) ; `envoyerDepart(capturer: () => Promise<{ uri; largeur; hauteur }>): Promise<{ eventId: string; personne?: number; porteOuverte?: boolean }>` ; `peutEnvoyerAuto(dernier: Date | null, maintenant: Date): boolean` (30 s minimum).

- [ ] **Step 1 : écrire les tests**

```ts
test('message conforme', () => expect(imageCaptureeSchema.safeParse(construireImageCapturee({ uri: 'f', largeur: 1280, hauteur: 960, maintenant: new Date('2026-12-07T09:14:00Z') })).success).toBe(true));
test('image supprimée après envoi', async () => { apiAccepte(); await envoyerDepart(capture('file:///c.jpg')); expect(FileSystem.deleteAsync).toHaveBeenCalledWith('file:///c.jpg', { idempotent: true }); });
test('30 s entre deux envois automatiques', () => { const t = new Date('2026-12-07T09:14:00Z'); expect(peutEnvoyerAuto(t, new Date(+t + 29000))).toBe(false); expect(peutEnvoyerAuto(t, new Date(+t + 30000))).toBe(true); });
```

- [ ] **Step 2 : implémenter** l'écran (§5.13) : `expo-keep-awake`, états « EN ATTENTE », « DÉPART À {heure} », « IMAGE ENVOYÉE », « ÉCHEC DE L'ENVOI » ; détection de mouvement seulement si `extra.detectionMouvement`.
- [ ] **Step 3 : marquer « écrite, non testée »** puis **commit** `mobile : rôle caméra du boîtier et simulation de départ`.

### Task 16 : Vérification d'un bloc et preuves

**Files:**
- Create: `06-application-mobile/documents/preuves/` (captures, journal de vérification)
- Modify: `06-application-mobile/tasks/todo.md`, `06-application-mobile/README.md` (lancer l'application, mode démo)

- [ ] **Step 1 : types** : `npx tsc --noEmit` ; attendu : aucune sortie, code 0.
- [ ] **Step 2 : linter** : `npx expo lint` ; attendu : 0 erreur.
- [ ] **Step 3 : tests** : `npx jest` ; attendu : toutes les suites au vert. Chaque échec se corrige à la racine puis se reprouve par ce qu'il touche.
- [ ] **Step 4 : rendu** : `npx expo start --web` en mode démo, capture de chaque écran à 390 × 844 et comparaison avec les exports `Application mobile/Écrans/` (écarts consignés ou corrigés). La caméra et les notifications ne se prouvent pas sur le web : le dire dans le journal.
- [ ] **Step 5 : sur téléphone** (Karamo, Expo Go, réseau local) : parcours d'entrée, alerte reçue, trois réponses, pause, laboratoire avec le serveur de vision, scénario à deux téléphones. Résultat noté point par point dans `preuves/journal.md`, avec ce qui n'a pas pu être prouvé.
- [ ] **Step 6 : commit** `mobile : vérification du lot et preuves`.
