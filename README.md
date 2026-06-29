# BadWallet Web Dashboard — SPA Angular 17

Single Page Application Angular consommant la **BadWallet API** (port 8080).
Deux espaces : **Agent de guichet** (gestion des portefeuilles) et **Client** (self-service).

## Prerequis

- Node.js 18.19+ ou 20+
- npm 9+
- Le backend demarre : `badwallet-api` (8080) **et** `payment-service` (8081)

## Demarrage

```bash
cd badwallet-web
npm install
npm start          # => http://localhost:4200
```

Au premier lancement : ouvrez l'**espace Agent** → bouton « Injecter donnees demo »
(cree les portefeuilles 770000001 / 770000002 / 770000003). Connectez-vous ensuite
en **Client** avec `770000001`.

## Architecture (conforme au sujet)

```
src/app/
├── core/
│   ├── models/         interfaces (Wallet, Transaction, Facture, ApiResponse...)
│   ├── services/       WalletApiService, BillingApiService, SessionService,
│   │                   BalanceStore (Signals), ToastService
│   ├── interceptors/   errorInterceptor (toasts d'erreur globaux)
│   ├── guards/         clientGuard, agentGuard (protection des routes par role)
│   └── validators/     phoneValidator, notSamePhoneValidator (sync),
│                       walletExistsValidator (async)
├── shared/
│   ├── pipes/          XofPipe (devise), PhonePipe (+221 ...)
│   └── components/     ToastComponent, LoaderComponent, BarChartComponent
├── layout/header/      en-tete + solde temps reel (Signals)
└── features/
    ├── auth/           login (choix du role)
    ├── client/         dashboard, transfer, bills (current/history), transactions
    └── admin/wallets/  listing pagine, recherche, creation, depot, retrait, seed
```

Tous les composants sont **standalone** ; le routing est en **lazy loading**.

## Correspondance avec le backend

L'app appelle le wallet via le prefixe `/api` (context-path Spring). Les reponses
sont enveloppees dans `ApiResponse<T>` ; les services extraient `.data`.

| Action UI                | Appel reel backend                                   |
|--------------------------|------------------------------------------------------|
| Liste portefeuilles      | `GET /api/wallets` (pagination cote client)          |
| Creation                 | `POST /api/wallets`                                  |
| Recherche / detail       | `GET /api/wallets/{phone}`                            |
| Solde (Header, Dashboard)| `GET /api/wallets/{phone}/balance`                   |
| Depot (Agent)            | `POST /api/deposit/{phone}`                           |
| Retrait (Agent)          | `POST /api/withdraw`                                  |
| Transfert (Client)       | `POST /api/transfer`                                 |
| Factures du mois         | `GET /api/external/factures/current?phone=`          |
| Paiement factures        | `POST /api/pay-factures`                              |
| Historique               | `GET /api/wallets/{phone}/transactions`              |
| Donnees demo             | `POST /api/wallets/seed`                              |

> Le sujet proposait des chemins ideaux (`/api/wallets/{id}/deposit`, pagination
> serveur, etc.). Cette app est cablee sur les **endpoints reels** du backend
> deja livre ; les ecarts sont absorbes ici (pagination cote client, depot par
> `{phone}`).

## Cote backend (deja applique)

Pour autoriser l'appel depuis `localhost:4200`, le wallet expose :
- `server.servlet.context-path: /api`
- une classe `CorsConfig` (origine `http://localhost:4200`).

## Competences couvertes

HttpClient + RxJS (`map` sur `ApiResponse`), Reactive Forms (validateurs sync +
async sur le destinataire), Pipes personnalisees (`xof`, `phone`), gestion des
erreurs (toasts via intercepteur), State management (Signals : `BalanceStore`
met a jour le Header sans rechargement), Guards & Interceptors.
# front-endAngular
