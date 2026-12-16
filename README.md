# Bible Quiz App — Judges & Galatians

A two-round Bible Quiz presentation app cloned from [kayodeadeniyi/quiz-app](https://github.com/kayodeadeniyi/quiz-app) and configured with **180 KJV-based questions** covering the books of **Judges** (all 21 chapters) and **Galatians** (all 6 chapters).

## Quiz Structure

- **Round 1 (`src/config/questions-round1.json`)**: 30 sequential questions (15 Judges on odd numbers, 15 Galatians on even numbers) with keyboard navigation (`←` / `→`), optional 10-second Auto Advance (`Space`), sound effects, and an end-of-round answer review screen.
- **Round 2 (`src/config/questions-round2.json`)**: 150-question interactive selection board (75 Judges on odd numbers, 75 Galatians on even numbers) with option locking, answer reveal, audio feedback, confetti on correct answers, progress tracking, and board reset.
- Previous question sets (`exodus-romans` and `daniel-hebrews`) are archived in `archive/questions/` (excluded from Electron and Vite builds).

## Running Locally

### Web App (Vite)

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

### Desktop App (Electron Forge)

```bash
npm start
```

Package installers:

```bash
npm run make:mac
npm run make:win
npm run make:linux
```
