# Troubleshooting and FAQ

**Connect Google shows "redirect_uri_mismatch" / "origin not allowed".**
The page's origin isn't in the OAuth client. In Google Cloud (project `budgeter-510810`) → Credentials → "Budgeter Web" → Authorized JavaScript origins, add it (e.g. `https://budgeter.<your-deployer-domain>`). Changes can take a few minutes.

**A sign-in popup flashes now and then.**
Browser Google tokens last about an hour; the app renews on your next tap. Allow popups for the site if renewal fails.

**The date budget never loads.**
The build has no `EXPO_PUBLIC_FIREBASE_API_KEY`, or the site's domain isn't in Firebase Authentication → Authorized domains, or the browser key's HTTP-referrer restriction doesn't include the site.

**"Gemini rejected the key" (or another provider).**
The key is wrong, revoked, or for a different provider. Profile → AI → pick the login → paste a new key. A 404 means the model name doesn't exist for your account: pick another model there.

**"... rate limit hit".** Wait a minute; free Gemini keys allow a few requests a minute.

**Claude / a custom server fails with a network error.** The server must allow browser requests (CORS). Anthropic is called with `anthropic-dangerous-direct-browser-access`. For Ollama set `OLLAMA_ORIGINS` to the site's origin. Keys are only sent over HTTPS, or HTTP to localhost / your home network.

**A receipt reads badly.**
Use a flat, sharp, well-lit photo. With an AI provider, models that can't see images fall back to the text read in the browser. You can always edit items and clear the printed total.

**My AI key disappeared.**
Clearing the site's data removes the encrypted key and its IndexedDB encryption key. Use the AI action again and the popup asks for it.

**Two devices show different numbers.**
Sync is last-writer-wins per record. If you edited the same expense on both within a minute, only the later edit stays. Open the app on both to let each sync once.

**Where is my data?**
In this browser's localStorage and, with sync on, your own "Budgeter" Google Sheet. There is no Budgeter server. Clearing site data removes the browser copy (keep sync on as a backup).

**Can I export?** The Google Sheet has a readable tab per month with one row per expense.

**`npm run build:web` fails with EBUSY on Windows.** Something (a static server, an editor) has `dist/` open. Stop it and rebuild.
