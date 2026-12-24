# Development guide

How to run, test and deploy Budgeter Web. To use the app, see the [tutorials](tutorials.md).

## Set up

You need Node.js 20.19.4 or later in the 20 line, 22.13 or later in the 22 line, or 24.3 or later.

```bash
git clone https://github.com/nyx-ulrix/budgeter-web
cd budgeter-web
npm install
npx expo start --web     # http://localhost:8081
```

The app works without any configuration beyond the committed `.env`. Two values control the online parts; [`.env.example`](../.env.example) lists both:

| Name | Where | Needed for |
|---|---|---|
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | `.env` (committed, public) | Google Sheets sync and sign-in |
| `EXPO_PUBLIC_FIREBASE_API_KEY` | `.env.local` (not committed) | Shared date budget only |

### Use your own Google and Firebase projects

1. In Google Cloud, enable the Drive and Sheets APIs and create a **Web application** OAuth client.
2. Add your origin (for example `http://localhost:8081`) to its authorised JavaScript origins. Google sign-in works only on listed origins.
3. Put the client ID in `.env.local` as `EXPO_PUBLIC_GOOGLE_CLIENT_ID`; it overrides `.env`.
4. The date budget also needs a Firebase project with Google sign-in and Firestore, its web key in `.env.local`, and its project ID in `src/date/client.ts`. The Firestore rules are not in this repository.

## Checks

| Command | What it does |
|---|---|
| `npm test` | 37 logic tests with the Node test runner |
| `npx tsc --noEmit` | Type check |
| `npm run build:web` | Static export to `dist/` |

The tests cover `core/`, the ledger, sync records, food look-up parsing, and a full sync against a fake Sheets API (`src/sync/sheets.test.ts`). Screens, sign-in and real services have no automated tests.

## Conventions

- **Change state only through `store.update`** with a function from `src/data/actions.ts`. It stamps the changed records for sync.
- **Keep the phone app in step.** `src/core` and `src/data` follow the Kotlin files in [budgeter](https://github.com/nyx-ulrix/budgeter). `records.ts` and `Records.kt` define the shared sync format: a field one app does not know is dropped when that app saves the record.
- **New stored fields need a default** in the normalisers in `src/data/state.ts`.
- **Money is a whole number of minor units.** Use the helpers in `src/core/money.ts`.
- **`AGENTS.md` is Expo's general template.** This project does not follow all of it: it has no Expo Router, no `src/app/` folder, no EAS builds and no lint setup.

## Deploy

**Firebase Hosting:**

```bash
npm run build:web && firebase deploy --only hosting
```

This publishes `dist/` to the site `budgeter-app` in project `budgeter-510810`, served at app.budgeter.liewjiaen.com. The site's default Firebase addresses forward there, because Google sign-in is registered for that domain. Hashed files are cached for a year; the page itself is not cached.

**Any other static host:** serve `dist/` as a single-page app (unknown paths go to `index.html`), and add the new origin to the OAuth client. For the date budget, also add the host to Firebase Authentication's authorised domains and to the web key's allowed referrers. [`deploy/deployer.json`](../deploy/deployer.json) describes this for the self-hosted Deployer.

## Code map

[`graphify-out/graph.html`](../graphify-out/graph.html) is an interactive map of the code. Open it in a browser after cloning.
