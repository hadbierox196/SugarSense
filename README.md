## Environment variables

Copy `.env.example` to `.env.local` and fill in the values required by the features you use.
Keep `.env.local` and all service-account/private-key files out of Git. Firebase web
configuration values are exposed to the browser by design; protect the project with
Firebase Security Rules and appropriate API-key restrictions.

# Sugar Sense (Next.js)

Mobile-first diabetes companion: glucose, medicines, food, health check-in questionnaires and analytics.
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
    tests/page.tsx        Tests tab       (/tests): questionnaires
    analytics/page.tsx    Analytics tab   (/analytics)
    profile/page.tsx      Profile tab     (/profile)
    api/ai/route.ts       server-side OpenRouter proxy (key never reaches the browser)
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
as numbered files: `40-home.js`, `45-food.js`, `96-analytics.js`, `66-questionnaires.js` (the questionnaires and AI overall result), `98-tests-fullscreen.js` (full-screen shell),
`92-vessel-glucose.js`, and so on. **Later files intentionally override earlier function
declarations** (older drafts of Home, Analytics and the vessel remain in the early files).

After editing a part, run `npm run build:engine` (it also runs before `dev` and `build`).
Routing is done by Next; the engine's own nav is disabled in `99-next-glue.js`.

## AI features (optional) — OpenRouter

Set `OPENROUTER_API_KEY` in `.env.local` (and in Vercel -> Settings -> Environment Variables, then redeploy).
Defaults are the cheapest sensible choices: `OPENROUTER_MODEL=openai/gpt-oss-20b` for text and
`OPENROUTER_VISION_MODEL=google/gemini-2.5-flash-lite` only when a photo is sent. Requests ask OpenRouter to route
to the cheapest provider (`provider.sort = price`). Also set a spending limit on the key in the OpenRouter dashboard.
When the limit is hit the app tells the person and lets them enter carbs by hand.

## Urdu (اردو) support

The whole app, and especially the **Care Buddy** bot, works in Urdu with a right-to-left layout.

**Choosing a language.** On first launch a bilingual chooser (English / اردو) appears. It can be changed later in
*Profile → Language · زبان* (the page reloads). The Care Buddy also has its own **English / اردو** button in its header, so a
caregiver can set the app up in one language while the person using the bot speaks the other (saved as `ss.lang.bot`).

**Care Buddy (`src/lib/engine/parts/97-care-buddy.js`)** is natively bilingual:
- questions, hints, buttons, summary and safety warnings in Urdu; spoken with the phone's Urdu voice (`ur-PK`) and heard with Urdu speech recognition;
- it *understands* Urdu script, English and Roman Urdu at the same time, whatever language is on screen: number words (`ایک سو پچیس`, `ڈیڑھ سو`, `ساڑھے سات`), blood pressure (`ایک سو تیس بٹا اسی`), Urdu/Arabic-Indic digits, times (`صبح ساڑھے آٹھ بجے`, `2 گھنٹے پہلے`), yes/no (`جی ہاں`, `نہیں`), symptoms and foods (`دو روٹیاں اور دال دوپہر کے کھانے میں`);
- answers are saved with the same English keys as before (dish names, symptom names), so analytics and the doctor slip keep working;
- if the phone has no Urdu text-to-speech voice, the bot says so on screen and carries on silently (tap, type or speak still work).
- Parser tests: `npm run test:i18n`.

**Rest of the app.** The screens are drawn as English strings, so `src/lib/i18n/translator.ts` swaps in Urdu from a dictionary
(`ur-*.ts`, exact matches first, then pattern rules for text with numbers/names). Anything not in the dictionary simply stays in
English. The dictionary is only downloaded for Urdu users. Deliberately **not** translated: the doctor slip (a document for a clinician),
brand/units (`Sugar Sense`, `mg/dL`, `HbA1c`, `mmHg`), and the optional Cloud Function push alerts (`functions/index.js`).

**AI answers** (meal estimates, summaries) come back in Urdu when the app is in Urdu (`lang` is sent to `/api/ai` and `/api/meal`).
The safety filter that blocks dose/medicine instructions and "you have …" wording also has Urdu patterns (`BLOCK` in `src/lib/llm.ts`).

**Adding or fixing a translation.** Add `'English text': 'اردو'` to the right `src/lib/i18n/ur-*.ts` file; the key must equal the English text
exactly. Dish names live in one place, `src/lib/i18n/dish-ur.json` (shared by the translator and the bot). Urdu typeface and line height are in
`src/app/rtl.css` (`--ur-font`: Noto Naskh Arabic; switch to Nastaliq there if you prefer).
