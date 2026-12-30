# Architecture decision records

The main technical choices in Budgeter Web, written up on 24 December 2026 from the code, its comments and the commit history. Dates are when each change landed. Choices the two apps share (daily replay, minor units, record-level sync) began in the Android app and are explained in [its decision records](https://github.com/nyx-ulrix/budgeter/blob/main/docs/decisions.md).

| # | Decision | Status |
|---|---|---|
| [1](#adr-1-build-the-web-version-with-react-native-for-web) | Build the web version with React Native for Web | In use |
| [2](#adr-2-port-the-kotlin-logic-file-by-file) | Port the Kotlin logic file by file | In use |
| [3](#adr-3-keep-the-state-in-localstorage) | Keep the state in localStorage | In use |
| [4](#adr-4-sync-through-the-users-google-sheet) | Sync through the user's Google Sheet | In use |
| [5](#adr-5-sign-in-to-google-without-a-server) | Sign in to Google without a server | In use |
| [6](#adr-6-send-the-photo-to-the-ai-first) | Send the photo to the AI first | In use |
| [7](#adr-7-encrypt-keys-with-webcrypto) | Encrypt keys with WebCrypto | In use |
| [8](#adr-8-share-one-login-with-the-date-budget) | Share one login with the date budget | In use |
| [9](#adr-9-a-small-navigation-stack-instead-of-a-library) | A small navigation stack instead of a library | In use |

## ADR 1: Build the web version with React Native for Web

**13 October 2026**

- **Context.** The Android app was already released and written in Kotlin.
- **Decision.** The app uses Expo and React Native components, exported as static web files. Only the web build is shipped.
- **Trade-off.** The result is plain files that any static host can serve. The page carries React Native's web layer, and web-only features (file inputs, `localStorage`, history) are used directly, so the code would need work to run as a native app.

## ADR 2: Port the Kotlin logic file by file

**13 October 2026**

- **Context.** Both apps must show the same numbers for the same data.
- **Decision.** `src/core` and `src/data` follow the Kotlin files name for name, with matching tests. Both use whole minor units and the same table of currency decimals.
- **Trade-off.** A change in one app has an obvious counterpart in the other. Every rule is written twice, and nothing enforces that the copies match apart from the tests on each side.

## ADR 3: Keep the state in localStorage

**13 October 2026**

- **Context.** The phone keeps its state in one JSON file. The browser needed an equivalent that works offline and at once.
- **Decision.** One JSON object under `budgeter-state`, saved on every change and shared between tabs through the `storage` event.
- **Trade-off.** Simple, synchronous, and in the same format as the phone's file. The whole JSON is rewritten each time, and browsers cap the space at about 5 MB; a comment in `store.ts` names IndexedDB as the next step. If a save fails, the only sign is a console message.

## ADR 4: Sync through the user's Google Sheet

**13 October 2026**

- **Context.** The phone already exported expenses to a spreadsheet in the user's Drive.
- **Decision.** Both apps use that spreadsheet. A hidden `_sync` tab holds one stamped row per record, and the later change wins. Before first-time setup the web app only reads.
- **Trade-off.** No server and no second copy of anyone's data. Changes arrive at the next sync, up to a minute later while the page is open, and two edits to one record keep only the later one.

## ADR 5: Sign in to Google without a server

**13 October 2026**

- **Context.** A page with no backend cannot hold a client secret, so it cannot use refresh tokens.
- **Decision.** Use the Google Identity Services token client with the `drive.file` scope. Tokens stay in memory. An expired token is renewed on the user's next tap, since browsers block popups outside a tap.
- **Trade-off.** Nothing to deploy or protect. Sign-in lasts about an hour at a time, and a popup may flash when it renews.

## ADR 6: Send the photo to the AI first

**13 October 2026**

- **Context.** Reading text in the browser needs Tesseract, a download of about 10 MB on first use.
- **Decision.** With an AI provider set, the photo goes straight to it. Tesseract runs only if that fails or no provider is set. A rule-based reader then sorts the text.
- **Trade-off.** Users with a key skip the download, and scanning still works without one. The provider must allow requests from browsers, which some do not.

## ADR 7: Encrypt keys with WebCrypto

**13 October 2026**

- **Context.** Users paste their own AI keys, and a page has no equivalent of the Android Keystore.
- **Decision.** Keys are encrypted with an AES-GCM key that is created as non-extractable and kept in IndexedDB. Only ciphertext goes into `localStorage`. Keys are never synced.
- **Trade-off.** The keys cannot be copied out of storage as text. Code running inside the page could still use them, and clearing site data deletes them.

## ADR 8: Share one login with the date budget

**13 October 2026, moved 17 October 2026**

- **Context.** The date budget began in a separate Firebase project with its own key and sign-in. The first version had that key in the source; the same day it was moved to `.env.local` and the old key was revoked.
- **Decision.** Since 17 October the data is in Budgeter's Firebase project, and the Google token from the Sheets sign-in also opens the date budget. The web key is supplied at build time.
- **Trade-off.** One sign-in covers everything. A build without the key has no date budget. The Firestore rules are set in the Firebase project, not in this repository.

## ADR 9: A small navigation stack instead of a library

**13 October 2026**

- **Context.** The app has five tabs and a few screens pushed over them.
- **Decision.** `src/ui/nav.tsx` keeps the current tab and a stack of screens. Each pushed screen adds a browser history entry.
- **Trade-off.** Few lines and no dependency, and the browser's back button works. Screens have no addresses of their own, so they cannot be linked to, and a reload returns to Home.
