## Environment variables

Copy `.env.example` to `.env.local` and fill in the values required by the features you use.
Keep `.env.local` and all service-account/private-key files out of Git. Firebase web
configuration values are exposed to the browser by design; protect the project with
Firebase Security Rules and appropriate API-key restrictions.

# Sugar Sense (Next.js)

Mobile-first diabetes companion: glucose, medicines, food, screening tests and analytics.
Next.js 14 (App Router) + TypeScript. Data stays in the browser (`localStorage`).

## Run

```bash
npm install
cp .env.example .env.local   # optional, enables the AI features
npm run dev                  # http://localhost:3000
```

Production: `npm run build && npm start`.

## Structure

```
src/
  app/
    layout.tsx            fonts, metadata, <AppShell/>
    page.tsx              Home tab        (/)
    food/page.tsx         Food tab        (/food)
    tests/page.tsx        Tests tab       (/tests)
    analytics/page.tsx    Analytics tab   (/analytics)
    profile/page.tsx      Profile tab     (/profile)
    api/ai/route.ts       server-side Grok (xAI) proxy (key never reaches the browser)
    manifest.ts           PWA manifest
    globals.css           design system + all screen styles
  components/
    AppShell.tsx          mounts the DOM nodes the engine needs and boots it once
    BottomNav.tsx         Next <Link> tab bar (centre = Home)
    TabView.tsx           each route picks which screen the engine draws
  lib/
    claudeShim.ts         downloads (Blob) and AI (POST /api/ai) adapters
    engine/
      parts/*.js          feature modules, in load order (see below)
      engine.generated.js built from parts/ by scripts/build-engine.mjs
scripts/build-engine.mjs  concatenates parts/ into one ES module
```

### The engine

The screens (vessel illustrations, medicines, food, analytics, tests, triage, doctor slip,
reminders) are imperative DOM code that shares one scope. It lives in `src/lib/engine/parts/`
as numbered files: `40-home.js`, `45-food.js`, `96-analytics.js`, `98-tests-fullscreen.js`,
`92-vessel-glucose.js`, and so on. **Later files intentionally override earlier function
declarations** (older drafts of Home, Analytics and the vessel remain in the early files).

After editing a part, run `npm run build:engine` (it also runs before `dev` and `build`).
Routing is done by Next; the engine's own nav is disabled in `99-next-glue.js`.

## AI features (optional) — Grok (xAI)

Set `XAI_API_KEY` (and optionally `XAI_MODEL`, default `grok-4.7`) in `.env.local`.

- **Food tab → Log a meal**: pick a dish from the built-in library (46 dishes in Breakfast / Staples / Mains / Snacks / Sweets / Drinks;
  edit `DL` in `parts/30-food-base.js`), choose portion and meal, add an optional note. The reference values for that dish are sent to
  `/api/meal`; Grok scales them for portion and note and answers in a **strict JSON schema** (`src/lib/mealSchema.ts`): status, confidence,
  escalate, notes, assumptions, ranges for calories / carbs / protein / fat / fibre / sugar / sodium, glycemic impact, tips and swaps.
  The server validates every field, clamps ranges, rejects answers far from the reference table or containing medicine advice,
  and the app falls back to the local table whenever AI is off, declined or invalid.
- Also used by `/api/ai` for dish swaps, foot-photo and urine-strip reading, analytics insights and the slip summary.
- Without a key every feature falls back to local logic. The browser asks for consent once before the first AI call.
- `/api/ai` and `/api/meal` share a small in-memory rate limit; use a shared store (Redis, Upstash) if you deploy to several instances.

## Not included

- Background push, email or SMS reminders (needs a backend and a push provider).
  The Reminders sheet exports a `.ics` file so Android Calendar can alert you instead.
- Accounts, sync, expiring share links, QR codes, clinic or lab partners, ads.
- All thresholds, red-flag questions and advice need review by a clinician before real use.
  The app is for tracking and education and does not diagnose.

## Care circle (family sharing, Firebase)

A patient creates a private link (Profile → Care circle). Family open it with no account and see
medicines, meals and sugar (whatever the patient allows), and are alerted when something is wrong.

- Code: `src/lib/firebase/*` (init, anonymous auth), `src/lib/care/*` (snapshot, alert rules, Realtime Database API, push),
  `src/components/care/*` (screens), routes `/care` (patient) and `/care/[token]` (family).
  Preview the family screen without Firebase: `/care/demo?state=ok|attention|urgent|waiting|paused|stopped`.
- Data stays local; only a scoped summary is written to Realtime Database under a 144-bit random token.
- Firebase config comes only from `NEXT_PUBLIC_FIREBASE_*` env vars (see `.env.example`).
- **One-time Firebase setup**
  1. Authentication → Sign-in method → enable **Anonymous**.
  2. Realtime Database → Rules → paste `database.rules.json` (or `firebase deploy --only database`).
  3. Optional: restrict the web API key to your domain in Google Cloud Console.
- Alerts: raised on the patient's phone when data is saved (low/high sugar, skipped dose, Feeling ill result).
  Late doses and "nothing logged for 24 h" are worked out on the family's side. They show instantly while the page is open
  (plus a system notification if allowed). For notifications with the page closed: set `NEXT_PUBLIC_FIREBASE_VAPID_KEY`,
  set `APP_URL` for the function, then `firebase deploy --only functions` (Blaze plan).
- Privacy: Analytics records page views only. Pausing keeps the link; stopping deletes the link, summary and alerts.

## Care Buddy (daily check-in by voice or tap)

The bot button (bottom-left) opens a full-screen, one-question-at-a-time check-in for people who find apps hard:
sugar tested? reading, time, fasting/after eating/random, symptoms, blood pressure, medicine taken and when, and food eaten.
Each question is read aloud; answer by voice, typing or one big tap. Answers are cleaned (spoken numbers, times like "8 in the morning",
food names matched to the dish library), read back for confirmation, and only written when the person taps **Save**:
glucose → `S.g`, BP → `S.bp`, doses → `S.d`, foods → `S.meals`, whole check-in → `S.chk`.
Code: `src/lib/engine/parts/97-care-buddy.js` (+ `#bot` in `AppShell.tsx`, `.cb*` styles in `globals.css`).
Voice needs HTTPS (or localhost) and a browser with speech recognition (Chrome, Edge, Safari); otherwise it falls back to tap/type.

## Family links: setup checklist

If "Create link" fails, the error message on screen now says which of these is missing:

1. **Env vars** `NEXT_PUBLIC_FIREBASE_*` are set *before the build* (they are inlined at build time; on Vercel add them and redeploy).
2. **Firebase console → Authentication → Sign-in method → Anonymous** is enabled (press "Get started" first if Authentication was never opened).
3. **Realtime Database** exists and `database.rules.json` is published: `firebase deploy --only database`.
4. **`NEXT_PUBLIC_APP_URL`** is your live site address (e.g. `https://yourapp.vercel.app`). Without it, links use whatever address you opened the app from, so links made on `localhost` or a 192.168.x.x address will not open for family.
