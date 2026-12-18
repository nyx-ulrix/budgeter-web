# Budgeter Web

The web version of [Budgeter](https://github.com/nyx-ulrix/budgeter), the pixel-art budget planner. Same features as the Android app (daily budget with carry-over, receipt scanning with AI, bill splitting by item, trips, planned purchases, savings target, month-by-month savings history, a hidden bank-balance check, macros tracking and a date budget shared with a partner), built with React Native for Web (Expo). Live at **https://app.budgeter.liewjiaen.com**.

![Budgeter Web walkthrough](docs/media/budgeter-web-demo.gif)

> **Skills demonstrated:** TypeScript, React 19, React Native for Web, Expo 57, Node test runner. Offline-first state in localStorage, two-way last-writer-wins sync through the Google Sheets API, Firebase Auth + Firestore REST, WebCrypto key storage, in-browser OCR (Tesseract.js), LLM receipt parsing with bring-your-own keys, a line-for-line TypeScript port of a Kotlin domain layer with shared tests.

## Features

- **Today's budget** replayed day by day, so unspent days carry forward and monthly categories (groceries, bills) spread over the rest of the month.
- **Month in numbers**: spending by category, pace ("on track"), savings target kept aside first, and "in the bank" checked against your real balance.
- **Receipt scanning**: a photo goes to your AI provider (or is read offline in the browser), comes back as items, service charge, GST and total, and is checked against the printed total.
- **Bill splitting** for up to 8 people: equal, exact, percent, shares or by item, with who-owes-whom and paid-back tracking.
- **Trips** with planned costs and a monthly set-aside; **planned purchases** reserved in the month you buy them.
- **Macros**: meals from food expenses, presets, AI look-up per 100 g with portions, 7/30-day reports.
- **Shared date budget** with a partner (Firestore), shared with the phone app and the DateBudget site.
- **Google Sheets sync** with the Android app: one spreadsheet, a readable tab per month and a hidden `_sync` tab.
- **Bring-your-own AI key**: Gemini, OpenRouter, Claude, OpenAI, DeepSeek, Perplexity or any OpenAI-compatible server. The first AI action without a key opens a popup to paste one, then carries on.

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

## Architecture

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

The full system (phone app, web app, DateBudget site, Firebase, Sheets) and the flow charts for the daily budget, sync, receipts and the date budget are in the [Budgeter README](https://github.com/nyx-ulrix/budgeter#how-it-fits-together). A map of this repo's code is in [`graphify-out/graph.html`](graphify-out/graph.html).

## Screenshots

| Home | Transactions | Receipt split by item | Who owes what |
|---|---|---|---|
| ![Home](docs/media/web-01-home.png) | ![Transactions](docs/media/web-03-transactions.png) | ![Receipt](docs/media/web-04-receipt-split.png) | ![Split](docs/media/web-05-receipt-split-items.png) |

| Budget | Fixed costs | Trip | Macros | AI key popup |
|---|---|---|---|---|
| ![Budget](docs/media/web-06-budget.png) | ![Fixed costs](docs/media/web-07-budget-more.png) | ![Trip](docs/media/web-07b-trip.png) | ![Macros](docs/media/web-08-macros.png) | ![AI key](docs/media/web-10-ai-key-popup.png) |

Full walkthrough video: [docs/media/budgeter-web-demo.mp4](docs/media/budgeter-web-demo.mp4). The screenshots use made-up demo data.

## Documentation

- [Tutorials and how-to guides](docs/tutorials.md): first run, scanning a receipt, splitting a bill, syncing with the phone, adding an AI key, running it yourself.
- [Reference](docs/reference.md): source layout, state model, sync record format, AI provider API, environment variables, scripts.
- [Troubleshooting and FAQ](docs/troubleshooting.md).

## Shared with the phone app

Turn on Google Sheets sync in both apps with the same Google account and they share everything: expenses, budget lines, planned purchases, trips, meals, categories and settings. Both apps use one spreadsheet called "Budgeter": a readable tab per budget month, and a hidden `_sync` tab with one row per record, each with the time it last changed. On every sync each app takes the records the other changed more recently and writes its own newer ones. Deletions are kept as empty rows so they win too.

The web app syncs when it opens, after each change, when you come back to the tab, and every minute while it's open. Last change wins per record, and Google sign-in in a browser lasts about an hour (the app renews it on your next tap).

## Develop

```bash
npm install
npx expo start --web     # http://localhost:8081
npm test                 # logic tests (Node test runner via tsx)
npx tsc --noEmit         # typecheck
npm run build:web        # static export to dist/
```

## Deploy

Firebase: `npm run build:web && firebase deploy --only hosting` (project `budgeter-510810`, site `budgeter-app`, domain `app.budgeter.liewjiaen.com`).

Self-hosted Deployer: [`deploy/deployer.json`](deploy/deployer.json) describes the static build, the optional Firebase key and the Google OAuth origin the Deployer URL needs.

## Keys

- `.env` (committed) holds only the public Google OAuth client ID.
- `.env.local` (not committed) holds `EXPO_PUBLIC_FIREBASE_API_KEY`, Budgeter's Firebase web key, restricted in Google Cloud to the Budgeter and DateBudget sites. Only the shared date budget needs it.
- AI keys belong to each visitor, are encrypted in their browser and never synced.

The logic in `src/core` and `src/data` is a line-by-line port of the Android app's Kotlin (`core/`, `data/`), with the same tests. Keep the two in step, especially `records.ts` / `Records.kt`, which define the shared sync format.
