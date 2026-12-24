# Architecture

Budgeter Web is a static single-page app. The whole budget is one JSON object in the browser; Google Sheets sync, the shared date budget and AI reading are optional calls made straight from the page. There is no Budgeter server. The phone app, the DateBudget site and the outside services are drawn in the [Android app's architecture document](https://github.com/nyx-ulrix/budgeter/blob/main/docs/architecture.md). The reasons behind the design are in the [decision records](decisions.md).

## Modules

```mermaid
flowchart TB
    app["App.tsx<br/>setup gate, tabs, sidebar from 900 px"] --> screens["src/screens/*.tsx"]
    screens --> actions["data/actions.ts<br/>every state change"]
    screens --> ledger["data/ledger.ts<br/>totals and snapshots"]
    actions --> store[("data/store.ts<br/>AppState in localStorage")]
    ledger --> core["core/*.ts<br/>budget, money, split, receipt, macros"]
    actions --> core
    store --> records["data/records.ts<br/>stamps and merge"]
    records --> sheets["sync/sheets.ts"]
    google["sync/google.ts<br/>token client"] --> sheets
    screens --> date["date/client.ts<br/>Firebase Auth, Firestore REST"]
    screens --> ai["ai/ai.ts, ai/food.ts"]
    secrets["ai/secrets.ts<br/>encrypted keys"] --> ai
    screens --> scanner["ocr/scanner.tsx<br/>photo, Tesseract.js"]
    scanner --> ai
```

What each folder holds is listed in the [reference](reference.md#source-layout).

## State

`store.update(f)` is the only way to change data. It applies a function from `actions.ts`, compares the records before and after, stamps the changed ones with the time, saves the JSON to `localStorage` and tells the screens and the sync. Other open tabs pick the change up through the browser's `storage` event. JSON that cannot be read is copied to a separate key, not overwritten.

Nothing derived is stored. Today's budget, pace, savings and the bank check are worked out from the state each time, with the same day-by-day replay as the phone.

## Sync with the phone

```mermaid
sequenceDiagram
    participant W as Web app
    participant G as Google Identity Services
    participant S as Budgeter spreadsheet
    participant P as Phone app
    W->>G: request token (inside a tap)
    G-->>W: access token, about 1 hour
    W->>S: find or create the spreadsheet
    W->>S: read the hidden _sync tab
    S-->>W: records with their times
    W->>W: take records newer than mine
    Note over W: before first-time setup it stops here,<br/>so a blank state never goes up
    W->>S: write expenses to the readable month tabs
    W->>S: write my newer records to _sync
    P->>S: next sync on the phone
    S-->>P: newer records
```

- **When it runs:** on opening, two seconds after a change, when the tab becomes visible, when the connection returns, and every minute while the tab is visible.
- **One at a time:** a request made during a sync runs once it has finished.
- **When the token expires:** sync pauses and the next tap anywhere renews it, because browsers allow the sign-in popup only during a tap.
- **Conflicts:** the later change to a record wins. The [record format](reference.md#sync-record-format) is shared with the phone.

## Reading a receipt

```mermaid
flowchart TD
    photo(["Photo taken or picked"]) --> key{"AI provider set?"}
    key -->|yes| vision["Photo, at most 1600 px, to the provider"]
    vision -->|"fails"| ocr1["Tesseract.js reads the text,<br/>text goes to the provider"]
    ocr1 -->|"fails"| rules["Built-in reader (receiptText.ts)"]
    key -->|no| ocr2["Tesseract.js reads the text"] --> rules
    vision --> parsed["ParsedReceipt"]
    ocr1 --> parsed
    rules --> parsed
    parsed --> editor["Expense editor: check items against the printed total, split, save"]
```

The phone differs in one step: it always runs ML Kit on the photo first, because that needs no download.

## Shared date budget

The Google token from the Sheets sign-in is exchanged for a Firebase session with `accounts:signInWithIdp`, so there is one login. The app then reads and writes `budgets/{code}` and `budgets/{code}/tx/{id}` in Firestore over REST. A saved entry is shown at once, and only the newest reload may replace the list. Rules for the fund live in `src/date/money.ts`. The full sequence is in the [Android document](https://github.com/nyx-ulrix/budgeter/blob/main/docs/architecture.md#date-budget-shared-with-a-partner).

## What is stored where

| Data | Place | Leaves the browser? |
|---|---|---|
| Budget, expenses, trips, meals | `localStorage`, key `budgeter-state` | Only to the user's own Google Sheet, if sync is on |
| AI keys, date-budget refresh token | AES-GCM ciphertext in `localStorage`; the key is a non-extractable WebCrypto key in IndexedDB | A key goes only to its own provider |
| Google access token | Memory only | To Google and Firebase Auth |
| Receipt photo | Memory while it is read | Only to the AI provider the user set up |
| Shared date budget | Firestore | Yes; it is shared with the other member |

Encryption stops the keys from being read out of storage as text. It does not protect them from a script running inside the page.
