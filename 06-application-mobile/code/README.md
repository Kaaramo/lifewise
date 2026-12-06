# LIFEWISE, application mobile

Application Expo (SDK 58, TypeScript strict) de la sous-équipe 6. SPEC et user stories dans `../documents/`.

## Lancer

```powershell
npm install
npx expo start
```

Scanner le QR code avec Expo Go, le téléphone sur le même Wi‑Fi que l'ordinateur. L'adresse du serveur local se
règle dans `app.json`, `expo.extra.serveurParDefaut`, et se change à la liaison.

## Mode démo

Sans serveur, avec les données du scénario pilote :

```powershell
$env:EXPO_PUBLIC_MODE_DEMO = "1"; npx expo start
```

Dans ce mode, tout code de liaison est accepté sauf `000000`, qui montre l'état « code refusé ».

## Vérifier

```powershell
npx tsc --noEmit
npx expo lint
npx jest
```

Les tests tournent dans un fuseau UTC+1 constant (`jest.fuseau.js`).
