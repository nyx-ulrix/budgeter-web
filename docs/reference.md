# Reference

## Source layout

| Path | What it holds |
|---|---|
| `App.tsx` | Root: setup gate, toolbar, tabs (bottom bar on phones, sidebar from 900 px), scanner, AI key popup host |
| `src/core/` | Pure logic, no React: `budget.ts` (daily replay, pace, savings), `money.ts` (minor units, formatting), `split.ts` (equal / exact / percent / shares / by item), `receipt.ts` + `receiptText.ts` (parsed receipt model and the offline rule-based reader), `macros.ts` |
| `src/data/` | `state.ts` (types + normalizers), `store.ts` (the one `AppState`, saved to localStorage), `actions.ts` (every state change as a pure `(state) => state` function), `ledger.ts` (period snapshots and totals), `records.ts` (sync records), `rates.ts` (exchange rates), `countries.ts` |
| `src/sync/` | `google.ts` (Google Identity Services token client, scope `drive.file email`), `sheets.ts` (find/create the "Budgeter" spreadsheet, write month tabs, merge `_sync`) |
| `src/date/` | `client.ts` (Firebase Auth `signInWithIdp` + Firestore REST for the shared date budget), `money.ts` |
| `src/ai/` | `ai.ts` (providers, `chat`, `models`, receipt `parse`), `food.ts` (macros look-up / fill), `secrets.ts` (WebCrypto key store), `openrouter.ts` (OpenRouter PKCE login), `KeyPrompt.tsx` (the "AI key needed" popup) |
| `src/ocr/scanner.tsx` | Camera / file picker, photo shrinking, Tesseract.js OCR, AI-or-offline choice |
| `src/screens/` | Home, Txns, Expense (editor), Budget, Planned, Trip, Macros, Date, Profile, Setup |
| `src/ui/` | `components.tsx` (Window, PixelButton, PixelField, PixelDialog, Choice, ...), `theme.ts` (palette `Px`, type scale), `nav.tsx` (tab + screen stack tied to browser history), `MonthBar.tsx` |

## State model

Money is always an integer in **minor units** of the home currency (cents for SGD). The whole state is one JSON object, identical to the Android app's `state.json`:

```ts
interface AppState {
  setup?: Setup                     // country, currency, startDay (1–28), name, avatar, bank {amount, date}
  plans: Record<string, Plan>       // by period key "2026-12": income, lines[], caps, budget?, savingsTarget
  txns: Txn[]                       // expenses: total, category, items[], split (people, method, shares), foreign {currency, amount, rate}, tripId, ...
  planned: Planned[]                // things to buy later; money set aside is reserved in the month you set it aside
  trips: Trip[]                     // costs[] + monthly set-aside from monthlyFrom
  meals: Meal[]; presets: FoodPreset[]; macros: MacroGoals
  categories: string[]; monthlyCategories: string[]
  sync: SyncInfo                    // local only, never synced
  stamps: Record<string, number>    // record key → last change (ms), for sync
}
```

Plan line kinds: `EXTRA` (adds), `FIXED`, `SAVINGS`, `RESERVE` (planned purchase), `TRIP_FUND` (all subtract).

Every change goes through `store.update(f)` with a function from `data/actions.ts`. `update` diffs the records before and after and stamps the changed keys with `Date.now()`, which is what sync compares.

## Sync record format

The hidden `_sync` tab has one row per record: `key | stamp | json`. Keys:

| Key | Holds |
|---|---|
| `setup` | `Setup` |
| `categories` | `{ categories, monthlyCategories }` |
| `macros` | `MacroGoals` |
| `plan:<period>` | `Plan` |
| `txn:<id>`, `planned:<id>`, `trip:<id>`, `meal:<id>`, `preset:<id>` | one object each |

An empty `json` with a stamp is a delete. Each sync reads all rows, keeps the remote records with newer stamps (`mergeRemote`), and writes local records newer than the sheet's (`toUpload`). Month tabs (`2026-12`) are a readable copy of the expenses and are never read back. `src/data/records.ts` and the Android app's `Records.kt` must stay identical.

## AI provider API

All presets speak the OpenAI-style API: `POST {base}/chat/completions` with `Authorization: Bearer <key>` (Anthropic also gets `x-api-key` and `anthropic-dangerous-direct-browser-access`). `GET {base}/models` fills the model picker.

| Preset | Base URL | Default model |
|---|---|---|
| Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` | `gemini-3.8-flash` (sent with `reasoning_effort: "low"`) |
| OpenRouter | `https://openrouter.ai/api/v1` | `openrouter/auto` |
| Claude | `https://api.anthropic.com/v1` | `claude-haiku-4-5` |
| OpenAI | `https://api.openai.com/v1` | `gpt-5-mini` |
| DeepSeek | `https://api.deepseek.com` | `deepseek-chat` (text only) |
| Perplexity | `https://api.perplexity.ai` | `sonar` |
| Custom | any HTTPS (or local-network HTTP) server that allows CORS | your choice |

Receipt reading asks for JSON only: `merchant, date, currency, items[{name, qty, price}], discount, subtotal, service_charge, tax, tax_included_in_prices, total, category`. Keys are stored with `Secrets.put('key_<providerId>')`: AES-GCM with a non-extractable key in IndexedDB, ciphertext in localStorage. `needAi()` (in `KeyPrompt.tsx`) returns the active provider if it has a key, otherwise opens the popup and resolves with the new provider, or `null` if the visitor cancels.

## Environment variables

| Name | Where | Needed for |
|---|---|---|
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID` | `.env` (committed, public) | Google Sheets sync and date budget sign-in |
| `EXPO_PUBLIC_FIREBASE_API_KEY` | `.env.local` (not committed, public but restricted) | Shared date budget only |

There is no server and no secret in the build.

## Scripts

| Command | Does |
|---|---|
| `npx expo start --web` | Dev server on http://localhost:8081 |
| `npm test` | Logic tests (`src/**/*.test.ts`, Node test runner via `tsx`) |
| `npx tsc --noEmit` | Typecheck |
| `npm run build:web` | Static export to `dist/` (cache-busts the favicon) |
| `firebase deploy --only hosting` | Publishes `dist/` to `app.budgeter.liewjiaen.com` |
