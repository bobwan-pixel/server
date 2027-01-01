# LEVELUP 365

Mobile-first PWA prototype for turning life goals into quests.

## Current prototype
- Local player profile (no password or server authentication yet)
- Manual quests with daily/weekly/monthly/yearly periods
- Completion and XP/level progression
- Local quest suggestions by life category (rule-based, not an external AI model)
- Offline cache and installable PWA manifest

## Run
Serve this folder over HTTPS or localhost. GitHub Pages/Vercel can host the static prototype.

## Important limitations
This first version stores all data in the browser's local storage. Data does not sync across devices and is not protected by server-side accounts. Do not use it for sensitive information. Real multi-user login, database sync, and AI API integration are planned for the backend phase.
