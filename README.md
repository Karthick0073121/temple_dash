# Temple Dash Premium

Public website + browser game (Three.js r128): 8 worlds, 20 anime-style runners, monsters, portals, 8 modes, profiles and saves.

## Layout
- `index.html` - public landing page (generated from `landing.html`)
- `play/` - the game itself (`play/index.html`), installable as a phone app (manifest + service worker)
- `src/`, `vendor/`, `build.py` - game source; run `python3 build.py` to regenerate both HTML files
- `analytics.json` - visitor/player counting (see below)

## Put it online (Netlify)
1. Push this repo to GitHub.
2. Netlify -> Add new site -> Import from Git -> pick the repo. Settings come from `netlify.toml`.
3. Your site is live at `https://<name>.netlify.app` (landing page) with the game at `/play/`.

## See how many people use it (free dashboard)
The game reports visitors and a few events to GoatCounter (free for personal use, no cookies).
1. Sign up at goatcounter.com and choose a site code, for example `mytempledash`. Your private dashboard is then `https://mytempledash.goatcounter.com`.
2. Edit `analytics.json`: `{"goatcounter": "mytempledash"}`
3. Commit/upload the change. Netlify rebuilds and tracking starts.

What you will see: page views and unique visitors, countries, devices, referrers, plus these events:
- `login-guest`, `login-profile`, `new-profile`, `login-claude` - how many people signed in and how
- `run-classic`, `run-survival`, ... - how many runs were started in each mode

Notes: "members" are counted as unique visitors plus `new-profile` / `login-guest` events. Profiles are stored on each player's device, so there is no central member list.

## Android APK
Every push to `main` runs `.github/workflows/android-apk.yml` (Actions tab -> download the `temple-dash-apk` artifact). Not yet run by the author; if it fails, copy the error and ask for a fix.

## Notes
- Global leaderboard, multiplayer presence and cloud save only worked inside claude.ai; elsewhere the game uses local data.
- Profile PINs only separate save files on one device; they are not secure accounts.
