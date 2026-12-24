# Budgeter Web

**The Budgeter daily budget planner in the browser, in step with the Android app.**

[Live app](https://app.budgeter.liewjiaen.com) · [Android app](https://github.com/nyx-ulrix/budgeter) · [Tutorials](docs/tutorials.md) · [Architecture](docs/architecture.md) · [Decisions](docs/decisions.md) · [Reference](docs/reference.md) · [Development](docs/development.md) · [Troubleshooting](docs/troubleshooting.md)

![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![React Native for Web](https://img.shields.io/badge/React%20Native%20for%20Web-0.21-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-57-000020?logo=expo&logoColor=white)
![Google Sheets API](https://img.shields.io/badge/Google%20Sheets-sync-34A853?logo=googlesheets&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Hosting%20%C2%B7%20Auth%20%C2%B7%20Firestore-DD2C00?logo=firebase&logoColor=white)

Budgeter answers one question each day: how much can I spend? You set a monthly budget and a savings target, and it works out today's amount, saves up what you don't spend, and spreads bigger bills over the days that remain. This is the browser version, for people who want the planner on a computer, on a phone without the Android app, or alongside it. It keeps its data in the browser and, if you turn sync on, in your own Google Sheet, where the Android app picks it up.

![Budgeter Web walkthrough](docs/media/budgeter-web-demo.gif)

Full walkthrough video: [docs/media/budgeter-web-demo.mp4](docs/media/budgeter-web-demo.mp4) (made-up demo data).

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Skills demonstrated](#skills-demonstrated)
- [System diagram](#system-diagram)
- [Data flow](#data-flow)
- [Engineering trade-offs](#engineering-trade-offs)
- [Tech stack](#tech-stack)
- [Quickstart](#quickstart)
- [Configuration](#configuration)
- [Testing](#testing)
- [Deployment](#deployment)
- [Limitations](#limitations)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Credits and licence](#credits-and-licence)

## Features

- **Today's budget**, replayed day by day. Money you don't spend is saved up, and monthly categories (groceries, bills) spread over the rest of the month.
- **Month in numbers:** spending by category, pace, a savings target kept aside first, savings per past month, and a hidden "In the bank" check against your real balance.
- **Receipt scanning:** a photo goes to your AI provider, or is read offline in the browser. It comes back as items, service charge, GST and total, and is checked against the printed total.
- **Bill splitting** for up to 8 people: equal, exact, percent, shares or by item, with who owes whom and paid-back tracking.
- **Trips** with planned costs and a monthly set-aside, and **planned purchases** you put money aside for. What you set aside comes off the current month.
- **Macros:** meals from food expenses, presets, AI look-up per 100 g with portions, 7 and 30-day reports.
- **Shared date budget** with a partner, shared with the phone app and the DateBudget site.
- **Google Sheets sync** with the Android app: one spreadsheet, a readable tab per month and a hidden `_sync` tab.
- **Your own AI key:** Gemini, OpenRouter, Claude, OpenAI, DeepSeek, Perplexity or any OpenAI-compatible server. The first AI action without a key asks for one, then carries on.

## Screenshots

| Home | Transactions | Receipt split by item | Who owes what |
|---|---|---|---|
| ![Home](docs/media/web-01-home.png) | ![Transactions](docs/media/web-03-transactions.png) | ![Receipt](docs/media/web-04-receipt-split.png) | ![Split](docs/media/web-05-receipt-split-items.png) |

| Budget | Fixed costs | Trip | Macros | AI key popup |
|---|---|---|---|---|
| ![Budget](docs/media/web-06-budget.png) | ![Fixed costs](docs/media/web-07-budget-more.png) | ![Trip](docs/media/web-07b-trip.png) | ![Macros](docs/media/web-08-macros.png) | ![AI key](docs/media/web-10-ai-key-popup.png) |

## Skills demonstrated

| Skill | Where to look |
|---|---|
| Porting a tested domain layer from Kotlin to TypeScript | [`src/core`](src/core), [`src/data`](src/data), [`core.test.ts`](src/core/core.test.ts) |
| Two-way sync without a server, tested against a fake Sheets API | [`src/sync/sheets.ts`](src/sync/sheets.ts), [`src/data/records.ts`](src/data/records.ts), [`sheets.test.ts`](src/sync/sheets.test.ts) |
| Local-first state shared between browser tabs | [`src/data/store.ts`](src/data/store.ts) |
| Browser sign-in with short-lived tokens | [`src/sync/google.ts`](src/sync/google.ts) |
| Firebase Auth and Firestore over plain REST | [`src/date/client.ts`](src/date/client.ts) |
| Key storage with WebCrypto and IndexedDB | [`src/ai/secrets.ts`](src/ai/secrets.ts) |
| In-browser text recognition and AI receipt reading, with fallbacks | [`src/ocr/scanner.tsx`](src/ocr/scanner.tsx), [`src/ai/ai.ts`](src/ai/ai.ts) |
| One layout for phones and desktops | [`App.tsx`](App.tsx), [`src/ui/components.tsx`](src/ui/components.tsx) |

## System diagram

```mermaid
flowchart LR
    ui["Screens<br/>src/screens/*.tsx"] --> actions["data/actions.ts<br/>every state change"]
    actions --> store[("store.ts<br/>AppState in localStorage")]
    ui --> core["core/*.ts<br/>budget · money · split · receipt · macros"]
    actions --> core
    store <--> sheets["sync/sheets.ts<br/>_sync tab merge"] <--> gs[("Your Google Sheet")]
    ui --> date["date/client.ts"] <--> fs[("Firestore<br/>shared date budget")]
    ui --> ai["ai/ai.ts · food.ts · KeyPrompt.tsx"] --> prov["Your AI provider"]
    ui --> ocr["ocr/scanner.tsx<br/>Tesseract.js"]
```

Everything runs in the page; there is no Budgeter server. The whole system, with the phone app and the DateBudget site, is drawn in the [Budgeter README](https://github.com/nyx-ulrix/budgeter#system-diagram).

## Data flow

1. **Change.** A screen calls a function in `actions.ts`. The store saves the new state to `localStorage` and marks the changed records with the time.
2. **Recalculate.** Today's budget, pace and savings are worked out from the saved data. No totals are stored.
3. **Sync.** Two seconds later the app reads the `_sync` tab, takes any newer records, writes the readable month tabs, then uploads its own newer records. It also syncs on opening, when the tab comes back into view or online, and every minute while visible.
4. **Scan.** With an AI provider set, the receipt photo goes to it. Otherwise Tesseract reads the text in the browser. The result opens in the editor for you to check before saving.
5. **Share.** An expense marked "Date budget" goes to Firestore, where your partner's app sees it.

Diagrams for sync and scanning are in [docs/architecture.md](docs/architecture.md).

## Engineering trade-offs

| Choice | Benefit | Cost |
|---|---|---|
| React Native for Web, exported as static files | Any static host can serve it | Carries React Native's web layer |
| Kotlin logic ported file by file | Both apps show the same numbers | Every rule is written twice |
| One JSON object in `localStorage` | Works offline, same format as the phone | Browsers cap it at about 5 MB |
| The user's Google Sheet, not a server | Nothing to host; the data is the user's | Last change wins per record; changes arrive at the next sync |
| Google sign-in without a backend | No client secret and nothing to deploy | Sign-in lasts about an hour and renews on the next tap |
| Your own AI key, with an offline reader | No shared key or running cost | Best results need setup; the provider must allow browser requests |

The context behind each choice is in the [architecture decision records](docs/decisions.md).

## Tech stack

| Layer | Tools |
|---|---|
| UI | React 19, React Native 0.86 + react-native-web 0.21, Expo 57 (static web export), pixel fonts (Press Start, Silkscreen, VT323) |
| Logic | Plain TypeScript in `src/core` and `src/data`, ported from the Kotlin app, tested with `node --test` via `tsx` |
| Storage | localStorage (state), IndexedDB + WebCrypto AES-GCM (AI keys) |
| Sync | Google Identity Services token client, Google Drive + Sheets REST APIs |
| Shared budget | Firebase Auth (`signInWithIdp` REST) + Firestore REST, project `budgeter-510810` |
| AI / OCR | OpenAI-style `/chat/completions` against the provider you pick; Tesseract.js offline |
| Hosting | Firebase Hosting (site `budgeter-app`); `deploy/deployer.json` for the self-hosted Deployer |

## Quickstart

You need Node.js 20.19.4 or later in the 20 line, 22.13 or later in the 22 line, or 24.3 or later.

```bash
git clone https://github.com/nyx-ulrix/budgeter-web
cd budgeter-web
npm install
npx expo start --web     # http://localhost:8081
```

No account or key is needed to use the planner itself. More in the [development guide](docs/development.md).

## Configuration

| Name | Where | Needed for |
|---|---|---|
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | `.env` (committed; a public OAuth client ID) | Google Sheets sync and sign-in |
| `EXPO_PUBLIC_FIREBASE_API_KEY` | `.env.local` (not committed; restricted to the Budgeter and DateBudget sites) | Shared date budget only |

AI keys are not part of the configuration. Each visitor adds their own in the app; they are encrypted in that browser and never synced.

## Testing

| Command | What it checks |
|---|---|
| `npm test` | 37 tests of the budget, split, receipt, ledger and food logic, sync records, and a full sync against a fake Sheets API |
| `npx tsc --noEmit` | Types |

Screens, sign-in and live services have no automated tests.

## Deployment

`npm run build:web && firebase deploy --only hosting` publishes `dist/` to Firebase Hosting (project `budgeter-510810`, site `budgeter-app`). Other static hosts, and the Google settings a new address needs, are covered in [Deploy](docs/development.md#deploy).

## Limitations

- Data stays in one browser until sync is turned on. Clearing site data deletes the local copy.
- Two edits to the same record on two devices keep only the later one, judged by the devices' clocks.
- Screens have no addresses of their own, so a reload returns to Home.
- Reading a receipt without an AI key downloads about 10 MB the first time.
- The shared date budget is for two people and works only in builds that include the Firebase key. Its Firestore rules are in a private repository.

## Project structure

```text
App.tsx                 setup gate, tabs and sidebar
src/
  core/                 pure budget, money, split, receipt and macros logic
  data/                 state, store, actions, totals, sync records
  sync/                 Google sign-in and Sheets sync
  date/                 shared date budget client
  ai/ ocr/              AI providers, key storage, photo and text reading
  screens/ ui/          screens, components, navigation, theme
assets/                 fonts, icons and art
deploy/                 manifest for the self-hosted Deployer
docs/                   documentation and media
graphify-out/           generated map of the code
```

## Documentation

| Document | What it covers |
|---|---|
| [Architecture](docs/architecture.md) | Modules, state, sync and scanning diagrams, storage |
| [Decisions](docs/decisions.md) | Why the main choices were made and what they cost |
| [Reference](docs/reference.md) | Source layout, state model, sync record format, AI provider API, scripts |
| [Tutorials](docs/tutorials.md) | First month, scanning, splitting, sync, trips |
| [Development](docs/development.md) | Setup, checks, conventions, deployment |
| [Troubleshooting](docs/troubleshooting.md) | FAQ and fixes |

## Credits and licence

Built by [Jia En](https://liewjiaen.com). The [LICENSE](LICENSE) file is the MIT licence that came with the Expo project template and names Expo as the copyright holder. The placeholder art is CC0; sources are in the [Android app's credits](https://github.com/nyx-ulrix/budgeter/blob/main/CREDITS.md).
