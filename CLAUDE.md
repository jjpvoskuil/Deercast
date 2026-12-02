# Deercast — context for Claude

Owner: John (jjpvoskuil). Retiree, deer hunter in central Kentucky (Cub Run / Nolin Lake area). His stand is in **Hart County** (Zone 1) — Hart is the default county/location everywhere (`ui.DEFAULT_LOCATION`, `ui.DEFAULT_COUNTY`).
Wants direct, accurate answers; Claude writes all code and commits/pushes directly to `main`.

## What it is
Whitetail deer activity forecast app. Python + Streamlit, hosted on Streamlit Community Cloud,
**used on John's iPhone** (Safari, added to home screen). John develops/reviews from a Mac but
doesn't need to run anything locally. Design for phone screens first.

## Requirements (from John)
- Hourly activity score 0–10 (10 best), 14 days out, from known correlations with forecastable variables:
  at minimum weather, daily lunar phase, time of year (by day).
- Forecast any location by ZIP and/or map pin.
- Map with pins for actual stands; real-time wind direction/speed overlay showing scent drift from any stand or point.
- Development page with a punch list to track iterations.
- Regulations page: current deer regs for the chosen ZIP/pin (county → zone, seasons, bag limits, CWD rules).
- Map defaults to satellite view.
- Hunt Log page (web, v0.8.1): one 'Deer seen' card per sighting (Buck/Doe/Doe fawn/Button buck/Fawn?/Unknown; from stand or trail cam — cam deer count toward validation, and toward a linked stand's Best-stand history via `hours[].at` + `cam_stands`); shots live inside the session: 'I took a shot' → let-it-lie timer → `TrackMode.jsx` full-screen tracking map (GPS breadcrumb path, one-tap pins, stop/resume trips, found it / call it off, draw path + tap pins to recreate later); Hit analysis (`ShotScreen.jsx`; the deer is `DeerArt.jsx` — hand-drawn hide over organ drawings fitted to the model ellipsoids, Outside/Inside toggle — Outside by default every time so the shot isn't placed by looking at organs, `?outline` shows the model) opens as an overlay and merges into the shot; no Shot tab. Original: live sit (start/stop, quick +Buck/+Doe/+Fawn/+Unknown, activity, bait site) + past-hunt entry (deer seen together = one entry with per-type counts, `group` id; optional direction/distance from stand, came from, went toward → `lat`/`lon`; form clears after save; logged hunts editable inline incl. start/end, re-scored on save); each hour saved with forecast score → validation (deer/hour by score band, Spearman ρ). **Hunt map** (web, 11-12): each logged hunt → '🗺️ Map this hunt' (`HuntMap.jsx`, App overlay) with toggleable layers — wind cone at your spot hour by hour (hourly wind via `weather.fetchRange`, thermals-bent; falls back to the logged start wind), deer seen + came-from/went trails, shot deer (stand → hit → where it ran: hit analysis 'ran', else its sighting's 'went toward' — `lib/huntmap.js` `shotRun`/`shotSighting`), tracking trips, tracking pins + recovery, stands & bait; drawing shared with `TrackMode.jsx` via `mapdraw.js`. Tracking map shows the same 'Where it ran' arrow (toggle). Deer sightings are no longer on the main Map (John: clutter). **Hunt photos** (web, 11-12): `Photos.jsx` strip on the live sit + each logged hunt (camera or library via `<input type=file accept=image/*>`; caption; 'Goes with' a Deer seen entry — auto-picks one saved in the last 15 min during a sit; GPS when taken live, else the linked deer's spot), full-screen viewer, 📷 layer on the hunt map. Records in `hunt.photos[]` (`{id, path, w, h, caption, group, time?, lat?, lon?}` — carried through end-of-sit and hunt edits, deleted with the hunt/discarded sit); files shrunk on the phone (`lib/photos.js`: 1600 px JPEG ~300 KB + 360 px `_t` thumbnail, EXIF dropped) in the private Storage bucket `hunt-photos` at `<ground id|none>/<owner email>/<id>.jpg`; rules in `schema.sql` (ground members read, owner adds/deletes), tested by `bash web/supabase/rls_test.sh`. Not in the table backups.
- Map: bait/food marks — broadcast corn feeder, shelled corn pile, ear corn pile, other food — with last-filled date + 'Filled today'.
- Bow Setup page (`app_pages/gear.py`, `deercast/archery.py`, `gear.json`): setups with IBO/rated speed, draw weight/length, arrow weight, tip, arrow length + balance point → FOC (`archery.foc`), est. fps, KE, momentum, bone-penetration rating; active setup feeds the Shot page. **Gun Setup** (web, `MoreScreen.jsx` GunPage + `lib/ballistics.js` G1 trajectory; `gear` doc `guns`/`active_gun`); `lib/gear.js` = the bow/gun picker used by the hunt, shot and hit analysis; regs season filter by weapon.
- **Multi-user (v0.7):** Google sign-in (`st.login`, `[auth]` secrets; Authlib). Allow-list = `users.json` (admin adds on Grounds page); `ADMIN_EMAIL(S)` secret always admin. Falls back to APP_PASSWORD (single owner; URL token `k`) until `[auth]` exists.
- **Hunting grounds:** a property with its own home location (forecast/map/regs open there), shared with members. Ground picker popover at top of every page; 🏞️ Grounds page (switch, create, rename, home from street address (Census geocoder JSONP → Nominatim fallback), ZIP or current location, members, delete; admin: App users). Development page admin-only. First ground "Lewis/Klein Property" migrated from single-user data (owner John; Matt Klein to be added).
- Peak rut date by state/region (`deercast/rut.py`, agency sources); sidebar override + reset (`ui.rut_for`).
- Thermals bend scent cones (terrain slope + sun phase, `deercast/terrain.py`); optional drift-field grid of arrows on the Map.
- Best stand: Forecast page ranks stands for morning/evening of a chosen day (`deercast/beststand.py`): top forecast hours × scent fit (wind+thermals vs good winds) × logged-sightings history.
- Home-screen: Deercast icon/name, full-screen (`static/`, `ui.add_home_screen_tags`; `server.enableStaticServing`). Icon (11-11, John): Voskuil Outdoors patch shared with Fishin Magician — dark forest field, orange band with stars, cream "VO" medallion, deer without its old ring; generated by `web/tools/make_icons.py --style medal` in the Voskuil-Fishin-Magician repo (writes both apps' icons). `tools/make_icon.py` = the old icon.
- Shot & Recovery page: rotate deer (angle + side), tap crosshair on entry spot, shot angle from stand height/distance → organs hit, survival time, wait time, travel distance, probability search map, weather alerts, tracking tips, save to log.

## Architecture
- `deercast/scoring.py` — the model; tunable constants in `MODEL`, `SEASON_KNOTS`, `HOT_THRESHOLD_F`. Documented in `docs/MODEL.md` — keep that doc in sync.
- `deercast/weather.py` — Open-Meteo (no key). `astro.py` — PyEphem. `geo.py` — zippopotam.us ZIP lookup.
- `deercast/scent.py` — downwind cone geometry. `storage.py` — JSON files in private repo `jjpvoskuil/deercast-data` via GitHub Contents API (Supabase/local fallbacks). **Layout (v0.7, `deercast/accounts.py`):** `data/users.json`, `data/grounds.json`, `data/punchlist.json` (app-wide); `data/grounds/<gid>/stands.json|features.json` (shared per ground); `data/users/<sha256(email)[:12]>/hunts.json|active_hunt.json|gear.json|shots.json` (personal; hunts/shots carry `ground_id`). Old top-level `data/stands.json` etc. = pre-v0.7 backup. `ui.load/save(name)` resolve the path automatically; `ui.ground_hunts()` gathers all members' hunts on the current ground (shared sightings map, Best stand history); shared data re-read every 90 s.
- `app_pages/` — forecast, map (folium + streamlit-folium, Esri satellite, compass), regs, dev punch list.
- `deercast/shot.py` (anatomy ellipsoids, ray-cast, outcomes), `shot_render.py` (matplotlib views; fixed frame so taps map linearly), `recovery.py` (polar search grid, log-normal distance × run direction × downhill bias × water/cover proximity; Open-Meteo elevation, OSM Overpass water/woods, hunter marks). Documented in `docs/SHOT_MODEL.md` — keep in sync. `app_pages/track.py` uses `streamlit-image-coordinates` for taps.
- `deercast/clock.py` — client-side JS hunt clock (time on stand + legal light/sunrise or sunset/legal-end countdowns), embedded via `ui.html_frame` (st.iframe). `ui.SCORE_COLORSCALE` (red=poor → green=best), `ui.lock_figure` + `ui.PLOTLY_CONFIG` for all charts (no zoom). `scoring.rut_peak_for(date, lat)` picks the rut for that date's season.
- `deercast/daychart.py` — Day-detail figure: score bars + hourly weather rows (temp, wind arrows, rain/cloud, pressure). To eyeball charts in the sandbox: `npm i @sparticuz/chromium` then `BROWSER_PATH=/tmp/chromium` + `fig.write_image` (kaleido ≥1).
- `deercast/huntlog.py` — session_hours (per-hour score/minutes/seen) + validation stats; `app_pages/log.py`. `scoring.score_forecast(start=...)` scores past days; `weather.fetch_hourly_range` (forecast API → archive fallback).
- `deercast/regs/` — county lookup via FCC Census Block API; curated state data (`kentucky.py`: 2026-27 seasons, zones for all 120 counties, CWD counties, sources). **Update every season** and bump `SEASON`/`VERIFIED`. Other states show agency + search link.
- Tests: `pytest -q tests` (synthetic weather; AppTest renders all pages without network; `conftest.py` gives each test an empty temp data dir). Run before every push.

## The web app (v0.8 — primary since 2026-11-04 cutover)
- **https://jjpvoskuil.github.io/Deercast/** — React (Vite) app in `web/`, published to **GitHub Pages** by `.github/workflows/pages.yml` on every push touching `web/` (build uses `BASE=/Deercast/`; use `import.meta.env.BASE_URL` / `%BASE_URL%` for any local asset path). Moved off Netlify 2026-11-09: its free plan allows ~20 deploys/month and silently skipped them (the Netlify project and `netlify.toml` were deleted 2026-11-10; Supabase allows only the GitHub Pages redirect URL). Check a deploy: `gh run list --workflow pages.yml`. The app shows its build time in the menu and under More.
  Supabase project `deercast` (`https://gzxobsvhzscouehlrxeg.supabase.co`): Google sign-in + all data.
  Rules (row-level security) in `web/supabase/schema.sql` — keep it re-runnable; John pastes it in the SQL Editor.
  **Data now lives in Supabase.** `deercast-data` (GitHub) is the pre-cutover backup; the Streamlit Cloud app was
  deleted 11-04 (its GitHub PAT revoked); the Python code stays as the reference the web app is tested against. The sandbox can't reach Supabase — test with `?demo` (browser-only
  made-up data via `lib/db.js` demoDb) and Playwright mocks of Open-Meteo/FCC/Overpass.
- Screens (v0.8.3): Forecast, Map (+ editing), **Hunt** tab (the sit in progress + open tracks), More → Grounds / **Hunt history**
  (past hunts, add a past hunt, forecast check; Mine / Everyone on this ground, others' hunts read-only) / Bow / Gun setup /
  Shot analyzer / Regulations / Development. One `HuntLogScreen` drawn with `view="live"|"history"`; App owns More's sub-page
  (`morePage`). The tab bar stays under the Shot analyzer and hunt map overlays (tapping a tab closes them); the tracking map
  stays full-screen. Screens under an overlay are `display:none` (iPhone taps went through stacked fixed layers).
  **Admins** see every ground and act as a member of each (schema.sql `is_member`), read everyone's shots, edit only their own.
  Recovery photos: TrackMode Found sheet → `hunt.photos[]` with `shot: <shot id>`. **Who's hunting** (More, `WhosHunting.jsx`): everyone
  else's `active_hunt` on any ground, watch read-only (30 s refresh) via `db.listLiveSits` + "docs live sit" / `on_live_sit` photo policy.
  **Help track** (11-14): Hunt tab lists others' open tracks on the ground → `App.openHelp` → TrackMode `helping` + `loadOthers` (15 s); helper's trips/pins in table `track_help` (`shot_key` = `shooter:shot`); ground members read shots on their ground.
  **Chat** (More, `Chat.jsx`, table `chat`, 8 s polling). **Update**: `version.json` per build + `lib/update.js` → dot on More.
  iPhone home-screen viewport bug (black-translucent status bar → page short by the status-bar height; nothing draws in the strip):
  status bar style is `default` since 11-13; `html.ios-short` (main.jsx) blends the strip if it's still there. Don't move fixed things below the page. Shell + theme: `Shell.jsx`, `styles.css` tokens, Light/Soft auto-switch by sun (`lib/theme.js`).
- All logic ported from Python lives in `web/src/lib/` with **parity tests** against Python fixtures
  (`cd web && npm test`): geo/terrain, model/ (scoring, astro, rut, beststand), huntlog, archery, shot, recovery.
  Change both sides, then regenerate: `python web/supabase/make_fixtures.py`, `make_model_fixtures.py`,
  `make_static_data.py` (KY regs + archery — **re-run after the yearly regs update**), `make_shot_fixtures.py`.
- RLS was verified on a local PostgreSQL 16 (`/usr/lib/postgresql/16/bin`, initdb as user postgres) with a stub
  `auth.jwt()` — redo that for any schema change before John runs it: `bash web/supabase/rls_test.sh` (stubs auth + storage; add checks there).
- **Backups:** `deercast-data/.github/workflows/backup.yml` (Mon & Thu + manual) dumps every table to
  `deercast-data/backups/supabase/*.json` with the `SUPABASE_SECRET_KEY` Actions secret (apikey header only); it also
  keeps the free project from pausing. Restore: `python web/supabase/make_restore.py <dir> > restore.sql` (tested
  round-trip identical on local Postgres).
- `make_import.py` / `make_restore.py` output contains stand coordinates — send it to John as a file, **never commit it**.
- John has no coding background: setup instructions go one screen at a time.

## Conventions
- Cached weather is keyed on `weather.SCHEMA` — **bump it whenever fetched columns/meaning change**, or Streamlit keeps serving old cached data (cache keys only see the cached function's own source).
- Every new data file must be classified in `accounts.GROUND_SCOPED` / `USER_SCOPED` (or stays app-wide).
- Never let `st.cache_data` cache a failed network lookup: raise inside the cached function and catch outside (see `ui.cached_elevations`, `ui.state_for`).
- Don't assign `st.session_state[widget_key]` after that widget is drawn — set a pending key and apply it before the widget on the next run (see gear.py `_gear_next`).
- Use `width="stretch"` not `use_container_width` (removed in newer Streamlit; st_folium still takes its own `use_container_width`).
- Units: °F, mph, inches, inHg. Times in the location's local timezone.
- Never commit secrets or stand coordinates to this (public) repo. Stand + punch list data live in the private `deercast-data` repo (PAT in Streamlit secrets only).
- Bump `deercast/__init__.py` `__version__` on meaningful releases.
- **End of every session:** append a dated entry to `docs/SESSION_LOG.md` (what changed, decisions, open items) and push.
- The sandbox may block outbound calls to Open-Meteo; test with `tests/synthetic.py`.
- Live punch list: since the cutover it's in Supabase (web app → More → Development → Export); Claude can't read it from the sandbox, so John pastes the export. `deercast-data` is the frozen pre-cutover backup — never write to it unless John asks.
- Session startup is automated via the claude.ai Project doc `claude/deercast-session-start.md` (+ a one-line Project instruction). `NEW_SESSION_PROMPT.txt` is the manual fallback; keep both in sync.
