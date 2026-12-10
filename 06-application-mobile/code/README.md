<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&color=0A0A0B&height=160&section=header&text=LIFEWISE%20%C2%B7%20mobile&fontSize=52&fontColor=FF7A1A&fontAlignY=45&desc=L%27alerte%20au%20moment%20du%20d%C3%A9part%2C%20sur%20le%20t%C3%A9l%C3%A9phone&descSize=18&descAlignY=75&descColor=F4F4F2" width="100%" alt="LIFEWISE, application mobile" />

![Expo](https://img.shields.io/badge/Expo_SDK_58-0A0A0B?style=for-the-badge&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native_0.88-0A0A0B?style=for-the-badge&logo=react&logoColor=FF7A1A)
![TypeScript](https://img.shields.io/badge/TypeScript-0A0A0B?style=for-the-badge&logo=typescript&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-0A0A0B?style=for-the-badge&logo=zod&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-0A0A0B?style=for-the-badge&logo=jest&logoColor=white)

</div>

L'application mobile du projet LIFEWISE (module Computer Vision, ENSA Tétouan), tenue par la sous-équipe 6. Au moment
où l'utilisateur passe la porte, elle affiche l'invitation à vérifier un objet (« Pensez à vérifier votre
portefeuille »), propose trois réponses et garde l'historique des départs. Elle parle à l'API commune du backend de la
sous-équipe 4 ; un mode démonstration rejoue le scénario pilote sans serveur.

SPEC et user stories : `../documents/`.

## Ce que fait l'application

| Moment | Écrans |
|:---|:---|
| **Entrée**, une seule fois | Bienvenue et rôle du téléphone, consentement par source et durée de conservation, liaison au serveur |
| **Tous les jours** | Accueil (objets vus, rendez-vous), notification à trois réponses, liste des alertes, détail d'une alerte |
| **Garder la main** | Historique des sept derniers jours et heure habituelle, réglages, collecte en pause, question à LIFEWISE |
| **Démonstration** | Laboratoire vision (photo analysée par les modèles de la Vision), rôle « caméra du boîtier » |

## Comment l'alerte arrive

```mermaid
flowchart LR
    B([Backend<br/>décision]) -->|GET /alerts?status=pending| A[Application<br/>écoute toutes les 2 s]
    A -->|schéma Zod du contrat| N[Notification<br/>3 réponses]
    N -->|POST /responses<br/>user.response 0.1.0| B
    N --> H[(Historique<br/>GET /history)]

    style B fill:#0A0A0B,color:#F4F4F2,stroke:#FF7A1A
    style N fill:#FF7A1A,color:#0A0A0B
```

Une réponse qui ne part pas (réseau coupé) est gardée sur le téléphone et renvoyée avec le même identifiant : le
backend ne l'applique qu'une fois.

## Lancer

```powershell
npm install
npx expo start
```

Scanner le QR code avec Expo Go, le téléphone sur le même Wi‑Fi que l'ordinateur.

### Mode démonstration, sans serveur

```powershell
$env:EXPO_PUBLIC_MODE_DEMO = "1"; npx expo start
```

Tout code de liaison est accepté sauf `000000`, qui montre l'état « code refusé ».

### Avec le backend

Le backend se lance depuis `04-decision-backend/code` (branche du backend), ouvert au réseau local :

```powershell
python -m pip install -r api/requirements.txt
python -m uvicorn api.app:app --host 0.0.0.0 --port 8000
```

Dans l'application, à l'écran de liaison, saisir `http://<adresse-de-l-ordinateur>:8000` et un code à six chiffres :
le backend n'a pas encore de liaison par code, la liaison vérifie qu'il répond. L'adresse proposée par défaut se
règle dans `app.json`, `expo.extra.serveurParDefaut`.

<details>
<summary><b>Ce que l'adaptateur traduit, et ses limites</b></summary>

<br/>

`src/lib/api/backend.ts` relie l'interface de l'application aux routes `/api/v1/...` du backend :

| Application | Backend |
|:---|:---|
| Alertes en attente | `GET /alerts?status=pending` |
| Réponse à une alerte | `POST /responses` (`user.response` 0.1.0) |
| Historique, habitude de départ | `GET /history`, regroupé par jour sur le téléphone |
| Correction d'une observation | `POST /history/{event_id}/corrections` |
| Réglages, pause, arrêt | `GET` et `PATCH /settings` |
| Effacer l'historique | `DELETE /history` |

- « Je l'ai » part comme `ignore` : le backend ne connaît que `remind_5min` et `ignore`.
- Le backend n'a qu'un interrupteur de collecte : le téléphone retient s'il s'agit d'une pause ou d'un arrêt, ainsi que la fin de pause, les jours de la plage, la conservation et le détail des consentements.
- Une correction ne porte que sur un objet que la vision a vu ; les autres sont écartées.
- La question à LIFEWISE, l'envoi d'image et le laboratoire vision répondent « indisponible » tant que le backend n'a pas ces routes.

Le client du serveur décrit par la SPEC reste disponible avec `expo.extra.api` = `"spec"`.

</details>

## Vérifier

```powershell
npx tsc --noEmit
npx expo lint
npx jest
```

Les tests tournent dans un fuseau UTC+1 constant (`jest.fuseau.js`). Le parcours complet contre un vrai backend est
un test d'intégration, ignoré par défaut :

```powershell
$env:LIFEWISE_BACKEND_URL = "http://127.0.0.1:8000"; npx jest api-backend-reel
```

Le backend doit avoir une plage horaire ouverte et au moins une alerte en attente.

<details>
<summary><b>Structure du code</b></summary>

<br/>

```
src/
  app/              écrans (Expo Router) : onglets, bienvenue, consentement, liaison, alertes, réglages, caméra du boîtier
  components/       composants de la charte : anneau, frise, feuilles, pastilles, intro animée
  lib/
    api/            interface unique : démonstration, adaptateur du backend, client de la SPEC
    contrat/        schémas Zod du contrat d'interface 0.1.0
    alertes/        écoute des alertes en attente
    notifications/  notifications locales et leurs trois actions
    reponses.ts     file des réponses hors réseau
    vision/         laboratoire vision
  textes.ts         tous les textes de l'interface
__tests__/          tests Jest
```

</details>

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=rect&color=0A0A0B&height=60&section=footer" width="100%" alt="" />
</div>
