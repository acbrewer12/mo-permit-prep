# MO Permit Prep

A study app for the Missouri driver permit test (Class F written test). It's a mobile-first PWA you can install on your phone and use offline. It's built with React, TypeScript and Vite, has no backend, and saves your progress in `localStorage`.

All questions come from `public/data/question-bank.json` (417 questions written from the August 2026 Missouri Driver Guide). The app never edits them. This is a study aid, not the official test.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev        # open the URL it prints (http://localhost:5173)
npm test           # checks: 417 questions load, the 25-question test never repeats, etc.
npm run build      # production build in dist/
npm run preview    # serve the build (service worker + offline) at http://localhost:4173
```

To try it on your phone while it runs on your computer (same Wi-Fi), use `npm run dev -- --host` and open the "Network" URL it prints on your phone.

## Put it on GitHub Pages

1. Create a new repository on GitHub, for example `mo-permit-prep`.
2. Push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "MO Permit Prep"
   git branch -M main
   git remote add origin https://github.com/<you>/mo-permit-prep.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**, and under **Build and deployment → Source** pick **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` runs the tests, builds the app with the correct base path for the repository, and publishes it. Check the **Actions** tab. When it's green, the app is at `https://<you>.github.io/mo-permit-prep/`.

Every push to `main` redeploys. The installed app updates itself the next time it opens online.

## Install it on your phone

- **iPhone (Safari):** open the Pages URL, tap **Share**, then **Add to Home Screen**.
- **Android (Chrome):** open the URL, tap the **⋮** menu, then **Install app** (or **Add to Home screen**).

Open it once while you're online. After that it works offline.

## Project layout

```
src/
  data/        question bank loading, shuffling, test selection, road sign map
  lib/         progress math (mastery, weak spots, streak, readiness) and storage
  hooks/       React context/hooks: settings, progress, question bank, quiz, router, timer
  components/  QuestionCard, ChoiceList, Feedback, RoadSign (SVG signs), bars, meters…
  screens/     Home, PracticeTest, TestResults, Study, Session, Flashcards, Progress, Settings, About
  __tests__/   Vitest checks
```

## How it works

- **Shuffling:** question order is shuffled every session, and the choices are reshuffled every time a question is shown. The right answer is tracked by its text, not its position.
- **Commercial chapter:** Chapter 15 (`onClassFTest: false`) is hidden unless you turn on **Include commercial chapter** in Settings.
- **Mastered:** answered right 2 times in a row.
- **Weak spots:** questions you've missed and haven't answered right twice in a row since, most-missed first. If there are fewer than 10, the questions you've missed most often are added.
- **First launch:** no sample data. Home shows a welcome card until you answer your first question.
- **Practice test timer:** starts when the first question appears. It is shown but not enforced.
- **Ready meter:** based on the average of your last 5 practice tests. "Ready" means at least 3 tests, all passed, with an average of 22/25 or better. "Almost ready" means an average of 19/25 or better.
- **Flashcards:** "Knew it" and "Didn't know" count as right and wrong answers for mastery and weak spots.
- **Road signs:** simple SVG drawings made in code (`src/components/RoadSign.tsx`), one per distinct sign. `src/data/signs.ts` maps each question to its sign, so every question about the same sign shows the same drawing. If a drawing would give the answer away (for example, "What shape is a stop sign?"), it shows only after you answer.
