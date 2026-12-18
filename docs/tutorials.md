# Tutorials and how-to guides

## Tutorial: your first month

1. Open https://app.budgeter.liewjiaen.com (or your own build).
2. **Setup** asks for your name, country (sets the currency), the day your budget month starts (pay day, 1–28), your monthly income and what is in the bank today.
3. Open **Budget** and add your **fixed costs** (rent, phone, insurance): they come off the month straight away.
4. Set a **savings target**. It is kept aside first; the rest is what you can spend.
5. Optionally set a **monthly budget** lower than everything available.
6. Back on **Home**, *Left to spend today* is your daily allowance. Spend less today and tomorrow's grows.
7. Log spending with **+ Expense**, or **Scan** a receipt.

## How to scan a receipt

1. Home → **Scan**, then take a photo or pick one.
2. With an AI provider, the photo (shrunk to 1600 px) goes to it and comes back as items, discount, service charge, tax and total. Without one, Tesseract reads the text in your browser and the built-in reader turns it into items (the first time downloads about 10 MB).
3. The editor shows the items. If items plus charges don't match the printed total, it shows the gap: fix an item or clear the total.
4. Pick the category and what it counts toward (monthly budget, a trip, or the date budget) and save.

## How to split a bill

1. In the expense editor, open **Split** and pick how many people (you are P1).
2. Pick who paid and how to split: **Equal**, **Exact**, **Percent**, **Shares** or **By item**.
3. For **By item**, tap the P numbers under each item; none picked means everyone shares it. Service charge and tax are spread over each item.
4. The summary shows each person's share and who owes whom. Tap a P number on the transaction later to mark them paid back. Only your share counts against your budget.

## How to add an AI key

You don't need to go anywhere first: the first time you use **Look up** or **Fill all from the name** in Macros (or scan with a provider whose key was cleared), an **AI key needed** popup opens.

1. Pick a provider (Gemini has a free key: **Get a key** opens Google AI Studio).
2. Paste the key and press **Enter** or **Save and continue**. The action you started carries on.
3. **Esc** or **X** cancels. To change models, add another provider or remove a key, use **Profile → AI receipt reading**.

The key is encrypted in this browser and sent only to that provider. It is never synced to your phone or to the sheet.

## How to sync with the phone app

1. In the web app: **Profile → Google Sheets sync → Connect Google**, and allow Budgeter to see the files it creates.
2. On the phone: Profile → Google Sheets sync with the same Google account.
3. Both apps find (or create) one spreadsheet named "Budgeter" in your Drive. Changes from either side appear on the other at the next sync (web: on open, after each change, on tab focus and every minute).

## How to plan a trip

1. Budget → **Trips → [+]**: name, country (sets the currency), dates.
2. Add planned costs (flights, stay, food). Their sum is the target.
3. Set **how much to set aside each month**; it leaves your monthly spending until the trip starts.
4. Use **Pay** on a cost booked early to record it as a trip expense. During the trip, spending counts toward the trip, not your daily budget.

## How to run it yourself

```bash
git clone https://github.com/nyx-ulrix/budgeter-web
cd budgeter-web
npm install
npx expo start --web
```

Google sign-in only works on origins listed in the OAuth client (localhost:8081 is). For your own Google Cloud project, make a Web OAuth client, add your origin and put its ID in `.env` as `EXPO_PUBLIC_GOOGLE_CLIENT_ID`. The date budget also needs a Firebase project with Google sign-in and `EXPO_PUBLIC_FIREBASE_API_KEY` in `.env.local`.

To host it: `npm run build:web` and serve `dist/` as a single-page app (unknown paths → `index.html`). `deploy/deployer.json` describes this for the self-hosted Deployer.
