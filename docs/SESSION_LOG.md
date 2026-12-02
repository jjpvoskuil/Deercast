# Deercast session log

Newest first. Each session: what changed, decisions made, and what's open.

---

## 2026-12-02 — Session 9: update pop-up, life-like deer (draft)
- **Update pop-up** (John: same as Fishin Magician). When `useUpdate` sees a newer `version.json`, a card above the tab bar says "New version ready" with **Update** (`applyUpdate`) and **Later**. Later hides it until the next build, keyed in localStorage `deercast.update.later`. It's hidden on the full-screen tracking map. The dot on More and the Update row stay.
- **Hit-analysis deer** (draft, waiting on John's OK): John asked for a realistic deer layer over an organ layer. Built `DeerArt.jsx`: a hand-drawn whitetail profile in model inches, placed with the shot projection, with paired legs and ears at their own depth for parallax. Organ drawings each fill their model ellipsoid; ribs too. A "See inside" slider (0 = deer, 100 = organs) replaces "Show vitals". `?outline` overlays the model ellipsoids to check alignment. John: neck and head looked small. v3: the drawn neck is thicker and the head is 1.25×. The model neck was thickened to match (`neck` semi 7.5/4.6/6.2, `neck_base` 7/6/9) in both shot.py and shot.js, and the shot fixtures were regenerated. John approved v3 and it was pushed. Then (John): the heart was too far forward and hidden by the shoulder. It moved to (10, 0, −5.2), from (12.5, 0, −4.5), in shot.py and shot.js, and the fixtures were regenerated. Low, tight behind the front leg. The heart and liver are now drawn on top of the near lung and the stomach so they show. The liver was always in the model, but it sits on the far side behind the stomach. Then (John, 17:42): the slider was replaced by an **Outside / Inside** toggle, default **Outside every time** (not remembered), so the shot is placed on the hide without seeing the organs; no hit-organ outlines show on Outside. **Arrow path diagrams** now use the drawn deer too: side view = `DeerView` broadside (head →; yaw 180 when mirrored), top view = new `TopView` (outline from above, ears, antlers, organs lowest-first so the spine is on top). One "See inside" slider (default 50%) covers both. SVG ids are unique per picture (`useId`). **Shoulder question** ("Did the arrow penetrate past the shoulder bone?") now always starts on "Yes / not sure" (`boneDefault = \"yes\"`). Before, it started on "Stopped at bone" for partial penetration or a Low bone rating.
- **Best stand** (John: the stand score looked like a day average): the activity part is now the session's **single best hour**, not the mean of its top 3. This is in both `beststand.py` and `beststand.js`; model fixtures were regenerated. Each stand shows "Best hour X.X at H AM/PM". Wind fit and history still scale the ranking score, so the big number equals the best hour when wind fit is 100% and history ×1. Note: the drawn head is a bit bigger than the model head ellipsoid, so a tap at the very edge of the head can read as a miss.

## 2026-11-20 — Session 8b: sign in with an email code
- A new user has no Google account. Besides Google sign-in, the sign-in screen now has "No Google account? Sign in with an email code" (`App.jsx` `EmailSignIn`: `signInWithOtp` with `shouldCreateUser`, then `verifyOtp` type `email`). It's a typed 6-digit code, not the email's link: on an iPhone the link opens Safari, not the home-screen app, and PKCE would fail there anyway. The allow-list is unchanged (`app_users`/RLS): unknown emails get "isn't set up for Deercast". The App users text now says email, not Google email.
- **Supabase setup John has to do:** (1) custom SMTP. The built-in mailer only delivers to the Supabase org's team members ("Email address not authorized") at about 2 emails/hour. Plan: his Gmail with an app password, smtp.gmail.com:465. (2) Add `{{ .Token }}` to both the **Magic Link** and **Confirm signup** email templates; a first-time email user gets Confirm signup. (3) Email provider on (default).
- John set up Gmail SMTP (app password) and the Magic link template with `{{ .Token }}`. Email-code sign-in works.
- **Sign-out bug** (John): "Couldn't load: null is not an object (evaluating 'A.listStands')". On sign-out `db` became null while `grounds` was still set, so `loadData` ran against null. Fix: `loadData`/`loadGrounds` return without a db, and an effect clears me, grounds, data, overlay, error and the names cache when signed out.

## 2026-11-14 — Session 8: edit a deer sighting
- John (on stand, iPhone screenshot): wants to edit a Deer seen entry during an active hunt, not just delete it.
- Each sighting row now has an ✏️ Edit button above the ✕. It opens the Deer seen card inline, pre-filled (counts per type, time, doing, feeder, where / trail cam). "Save changes" swaps that entry's records in place: same `group` id, so linked photos stay attached, and notes are kept. Cancel closes it. Works on the live sit (saved to `active_hunt` at once) and in the past-hunt form / inline hunt edit.
- A shot is linked to its sighting by the deer text (`shotSighting`); changing the counts on a sighting you shot at can unlink it on the hunt map.
- Checked with Playwright on `?demo`: start sit → save 1 Buck → Edit → add a Doe, Feeding → saved as "1 Buck, 1 Doe · Feeding".
- John: Matt's "Where (optional)" disappeared after a few sightings. Couldn't reproduce from the stand (4 saves in a row, Where stayed). The only way the card hides Where is "📷 On a trail cam", and that choice stuck after Save. Now the card goes back to "From my stand" after every save. If Matt's entries didn't show 📷, the cause is still open.
- 11:52, on stand: taps off again, started after John began a sit. Tap test: touch at screen y 775 → page y 713 (62 px = status-bar height); page height 812; tab bar measured at 686–750 but drawn at the screen bottom (~810–874). The red dot (drawn at page 713) shows at screen 775, so the page itself and touches agree. Only the fixed tab bar is drawn 62 px below where it really sits, so its taps work about 62 px above the icons. It's the same iPhone home-screen fixed-layer bug as 11-13. 11:54 John: it's everywhere on the page, not just the tab bar. So the whole drawn page sits about 62 px below where touches land (the drawing and touch mapping disagree by the status-bar height), and the dot/rect reading above is misleading. Starting a sit asks for GPS, and the location prompt/indicator is the likely trigger. Workaround: swipe the app closed and reopen it (the sit is saved in Supabase). No code change yet: John is hunting.
- 11:57: closing and reopening fixed it. **Self-heal added** (`main.jsx` `__vpReset`, iPhone home-screen app only). After a keyboard or time picker closes (focusout), the app comes back to the screen, a location fix (`myLocation`), or the view size changes, the page goes back to the top and WebKit is made to lay it out again (a 1-frame min-height nudge). It runs twice: at 60 ms and at 450 ms. It's skipped while an input still has focus. The Tap test now also shows view height@offset, scroll, safe top and the reset count/last cause. More shows "tap fixes N". This is a best guess at the trigger, since the sandbox has no iPhone. If it comes back, the Tap test numbers will show what moved.
- **Deer names** (15:36, John): the Deer seen card has "Deer names (optional)". Type a name and tap Add (or Enter), or tap a chip for a name used before on this ground. Chips show the picked names (✓) plus up to 8 recent ones, and the input's datalist has the rest. A sighting can have any number of names (John, 15:38). They're stored as `names: [...]` on each record of the sighting. `namesOf()` also reads a single `name`. The list of names comes from every hunt on the ground plus the live sit, newest first, matched case-insensitively, and the first spelling used is kept. Names show in the sighting list and in Who's hunting, and an edit keeps them. Not yet used on the hunt map or in Best stand / validation.
- **Hunt clock** (16:29, John): a sit started late morning (10:56) kept showing the sunrise/legal-light countdowns all afternoon. `HuntClock` picked morning vs evening from the *start* time (before solar noon = morning). Now it goes by the clock: the morning countdowns show until 30 min after sunrise, then it counts down to sunset and the end of legal light. The same fix applies in Who's hunting.
- **Help track** (16:36, John: "so someone can help the shooter track his deer"; he chose *join the shooter's track*). The Hunt tab lists other hunters' open tracks on this ground (hit, not recovered or called off, shot in the last 3 days; refreshed every 60 s) as "🤝 <name> is tracking a deer" → **Help track**. That opens `TrackMode` with `helping` = the shooter's shot. The helper's own GPS trips and pins are their own row in the new table **`track_help`** (`id = helper:shooter:shot`, `shot_key = shooter:shot`). The shooter's track and the other helpers' show read-only, one color per person (`drawPerson`, names under the title), and update every 15 s (`loadOthers`). The shooter's map shows the helpers the same way. Helpers can't mark found or call off; they drop a pin and call the shooter. **Schema:** members can now read the shots on their ground (`shots ground read`), plus the `track_help` table and policies. `rls_test.sh` passes 48 checks, run twice to prove it's re-runnable. **John must paste schema.sql into the Supabase SQL Editor.** Until he does, nothing breaks: members can't see others' shots yet, so no Help track cards appear, and the helper lookup on the shooter's map fails quietly. 18:52: John ran schema.sql in Supabase. Push scheduled for 10 PM CT from branch `release-1114`. Open: the `deercast-data` backup workflow doesn't dump `track_help` yet (not touched; it's frozen unless John asks).
- **Held, not pushed at first:** John was hunting with the app and asked for no changes mid-sit.

## 2026-11-13 — Session 7e: the strip under the tab bar, measured
- The 7d `--ios-gap` shift made the tab bar **disappear** on John's iPhone: iOS doesn't draw fixed elements below the page it thinks it has. Reverted (8:36). `--ios-gap` stays 0. More now shows screen measurements.
- John's iPhone (home-screen app): screen 402×874, page 402×812, safe top 62 / bottom 34. The page is short by exactly the status-bar height, the WebKit bug with `apple-mobile-web-app-status-bar-style: black-translucent` + `viewport-fit=cover`.
- Fix: the status bar style is now **`default`**. The page should start under the status bar and end at the real bottom (safe top 0). The status bar color is then iOS's own (theme-color is still updated by theme).
  - iOS may keep the old style until the app is removed and re-added to the home screen.
  - Fallback while the bug is present (gap 20–100 px **and** safe top > 20): `html.ios-short` colors the strip like the tab bar and drops the tab bar's home-indicator padding. More shows "short page" then.
- Open: John to update and report. If the strip is still there, remove and re-add Deercast to the home screen (data stays — it's in Supabase; he'll sign in again).
- 8:48: John re-added the app and the tab bar now reaches the bottom. But tapping right on a tab icon doesn't register; tapping a little above it does (touch offset?). Added **More → Tap test** (main.jsx `__tapTest`): a red dot where the phone says the touch landed, plus y, page height, tab bar top–bottom and the element hit. 8:54: with the Tap test on, taps landed right where they should and the tabs opened, so nothing was changed. If misses come back near the bottom edge, the likely cause is the iPhone's home-swipe zone: raise `--tab-pad` a few px (it's safe-bottom − 22 now). The Tap test stays under More as a diagnostic.

## 2026-11-13 — Session 7d: tab bar gap (iPhone bug), Update button, Chat
- **Tab bar "still high" — cause found from John's screenshot** (taken on the 7:28 build). There's a strip of page *below* the tab bar. This is the WebKit home-screen web-app bug: with `apple-mobile-web-app-status-bar-style: black-translucent` + `viewport-fit=cover`, the page comes out shorter than the screen by about the status-bar height, so `bottom: 0` sits ~60 pt above the real bottom.
  - Fix: `main.jsx` measures the gap (standalone iPhone only: screen height − innerHeight, 0–100 px, ignored while the keyboard is up) into `--ios-gap`. The tab bar, `.screen` (Map) and overlays extend down by it. `--tabbar` is now "page bottom → tab bar top" (`--tab-h − --ios-gap`), so every offset that used it stays right.
  - More shows "screen fit +N" when a gap was found, so John can confirm.
- **Update button.** Each build writes `version.json` (vite plugin, `__BUILD_ID__`). `lib/update.js` checks it at start, every 5 min and when the app comes back to the screen. If the server's build is newer: a red dot on the More tab, an "Update available" row at the top of More, and a row in the ground menu. Tapping reloads with a fresh `?v=` so the phone doesn't reuse GitHub Pages' ~10-min cached page.
- **Chat** (More → 💬 Chat, `Chat.jsx`): one room for every approved user. Bubbles with names and times; Enter or Send posts; tap your own message to delete it (admins: any). Polls every 8 s while open. The More-tab dot also lights for chat messages newer than when you last opened Chat (checked every minute; `deercast.chatRead`).
  - `schema.sql`: new `chat` table (`id, created, author, body` 1–2000 chars) with RLS: approved users read; post only as yourself; delete own (admin any). 8 new checks, 39 pass.
  - Not live/instant: polling, no push notifications.
- **John must run schema.sql again** (adds the chat table). Until then Chat shows an error. His first run (8:24) had used an older copy without the chat table. schema.sql now ends with `notify pgrst, 'reload schema'` so the API sees new tables at once. **8:29: John ran the current schema.sql, no errors; Chat opens.**
- Backup: `deercast-data/backup/backup.py` lists tables by name, so **`chat` is not backed up yet**. With John's OK it was pushed (11-13 8:25): added `"chat": "created,id"` to `TABLES`, skipped without failing on 404 until the table exists. Tested against a fake REST server, with and without the table. `make_restore.py` (this repo) restores `chat` now.

## 2026-11-13 — Session 7c: Who's hunting moved to More (any ground), tab bar lower still
- John: the tab bar still looked high. His "screenshot" attachment was actually schema.sql, so I couldn't see it. Lowered further anyway: 52 px + (home-indicator inset − 22 px), about 62 px on an iPhone vs 98 px originally. Asked John to check the build time (a home-screen app can keep an old copy until it's reopened).
- **Who's hunting is now a page: More → 🟢 Who's hunting** (`web/src/WhosHunting.jsx`). It lists everyone else with a sit going on **any ground**: name, stand, ground, time on stand, deer. Tap a name to **watch**: hunt clock, deer seen (newest first), photos and notes, refreshed every 30 s, nothing editable. The card on the Hunt tab is gone.
  - Live sits now save `ground_name` and `spot` (stand or GPS) so watchers off that ground get the right sun times. `HuntClock`/`fmtClock` exported from HuntLogScreen.
  - `schema.sql`: "docs live sit" = any approved user can read any `active_hunt` (was: ground members). New `on_live_sit(obj)` lets approved users read just the photos listed on someone's live sit (and their `_t` thumbnails), not their other photos. 31 rls checks pass.
  - **John must run schema.sql again.**

## 2026-11-13 — Session 7b: Hunt / Hunt history split, tab bar everywhere, recovery photos, admin sees all grounds (v0.8.3)
John's asks (11-13 morning):
- **Tab bar on the Shot analyzer.** The Shot analyzer and the hunt map now keep the tab bar under them. Tapping a tab closes the overlay and goes there. The Shot analyzer also got a Close / Back to the hunt button at the bottom. The **tracking map stays full-screen** (my call): a stray tap on a tab there would stop GPS path recording. Every More sub-page already had the tab bar.
- **Tab bar lower.** Its height went from 64 px + the full home-indicator inset to 54 px + (inset − 14 px). That gives about 24 px more page on an iPhone. The old room was for Netlify's badge.
- **Recovery photo.** Tracking map → 🦌 Found it now has "📷 Photos of the deer" (camera or library, caption "Recovered deer", GPS). The same strip shows on the panel after recovery. Photos go on the shot's hunt (`hunt.photos[]`, tagged `shot: <id>`), whether it's the sit in progress (active_hunt) or a logged hunt. They show on the hunt's photo strip and the hunt map. App resolves the hunt (`trackPhotos`). The Hunt screen re-reads the live sit when an overlay closes, and the "add the recovered deer as seen" step re-reads it before writing, so the photo isn't overwritten.
- **"Save — I hit it" → "Track and recover"** on a new shot. It still goes into Hit analysis first, then the let-it-lie timer → tracking. Editing a shot says "Save shot".
- **Hunt split.** The tab is now **Hunt**: open tracks, In the stand (live sit, shots, photos) and a "Hunt history" link. **More → Hunt history** has Add a past hunt, Does the forecast work? and the list of hunts. One `HuntLogScreen` is drawn with `view`. App owns More's sub-page (`morePage`; MoreScreen is controlled now).
- **Admin sees all grounds and hunt logs** (Matt's "Luke's farm" wasn't visible). `schema.sql`: `is_member()` is true for admins (stands, marks, everyone's hunts and photos on every ground), "grounds read" adds admins, and a new "shots admin read" policy. Admins still edit only their own hunts and shots, and only the owner renames, changes members or deletes a ground. 13 new checks in `rls_test.sh` (25 pass).
  - **John must run the updated schema.sql** in Supabase → SQL Editor before he can see Luke's farm.
  - Hunt history has **Mine / Everyone on this ground**. Other hunters' sits are read-only, with their name. Admins also see their shots. Members could already read others' hunts on a shared ground; the app just didn't list them.
- Demo: a second ground "Partner's Farm" (admin not a member) and a partner hunt.
- Checked with Playwright on `?demo`: Hunt tab, history + Everyone, back to More, Partner's Farm in the ground menu, tab bar under the analyzer + tab closes it, live sit → shot ("Track and recover") → analysis → map without GPS → Found it → photo saved → shows on the live sit.

- **Who's hunting** (John, same morning): the Hunt tab shows a "Who's hunting" card while anyone else on the ground has a sit going. It shows name, stand, since when and deer seen. Tap to view the sit read-only: hunt clock, deer seen, photos and notes, refreshed every minute. When nobody is sitting, it's one quiet line.
  - Live sits now carry `ground_id` (backfilled on load for a sit already running) and the weapon label.
  - `schema.sql`: new "docs live sit" select policy. A user_docs `active_hunt` row is readable by members of its `ground_id` (admins: all). Gear stays private and nobody can change another's sit (3 new rls_test checks, 28 pass).
  - `db.listLiveSits(gid)`. Demo has a partner sitting on Creek Blind.

**Open**
- John: run schema.sql (covers both admin visibility and Who's hunting). Then check Luke's farm appears in the ground menu and the tab bar height on the phone.
- Matt (and Luke) need the new build before their sits show up for others. An older build doesn't save `ground_id` until the sit is reopened in the new one.

## 2026-11-13 — Session 7: frozen buttons, Shot analyzer → Gun setup, time boxes overlapping
John (11-12 night, iPhone): the app froze — scrolling worked but no button did. Around the same time More → Shot analyzer took him to Gun setup. Time boxes run over the text next to them (Shot analyzer step 6, maybe more).
- **Cause (likely, not reproduced — the sandbox has no iPhone Safari):** the Shot analyzer, tracking map and hunt map open as an overlay *on top of* the current screen, which stayed mounted and visible underneath. Every screen is its own fixed, touch-scrolling layer, and iPhone Safari is known to hit-test stacked fixed scrolling layers wrongly — taps go to the layer underneath. "Gun setup" sits right above "Shot analyzer" on More, so a tap meant for the analyzer opened Gun setup underneath; the same mix-up makes buttons look dead while scrolling still works.
- **Fix:** while any overlay is open, the screens under it (Forecast, Map, More — Hunt Log already did) and the tab bar are hidden (`display:none`), not just covered. `.overlay` is now `position: fixed`. While the photo sheet/viewer is up, the app under it is made `inert` (`Photos.jsx`), since that sheet is see-through.
- **Time/date boxes:** iPhone Safari gives native time/date inputs a built-in width that ignores `width:100%`, so in the 2-column rows they ran over the neighbor. Global CSS now drops the native look for `input[type=time|date|datetime-local]` (`appearance:none`, `max-width:100%`, left-aligned value). Fixes every spot at once: Shot analyzer step 6, shot form "Time of shot", the long-sit "When did you climb down?" date/time, tracking manual date/time, and the rest.
- Checked in Chromium (Playwright, iPhone-size, `?demo`): More hidden and tab bar gone under the analyzer, Close returns to the More menu, step 6 time box stays inside its column.
- **Open:** John to confirm on his phone (check the build time under More first). If the freeze happens again, note which screen and what was open just before.

## 2026-11-12 — Session 6b: hunt photos
John: wanted to take a picture of a deer (or anything interesting) during a sit and keep it with the hunt log.
- **Photos on a hunt** (`web/src/Photos.jsx`):
  - A 📷 strip on the live sit ("Photo") and on every logged hunt ("Add photo"). On iPhone it offers Take Photo or Photo Library.
  - A sheet with a preview, an optional caption and "Goes with" a Deer seen entry. During a sit it defaults to a deer saved in the last 15 minutes.
  - A full-screen viewer to edit the caption or delete the photo.
  - 📷 Photos layer on the hunt map: pins with a thumbnail popup, plus a thumbnail row in the panel.
- **Stored:**
  - Record: `hunt.photos[]` = `{id, path, w, h, caption, group, time?, lat?, lon?}`. The location is the phone's GPS for live photos, else the spot of the deer it goes with.
  - Carried through end-of-sit and hunt edits. Deleted with the hunt or with a discarded sit.
  - Files are shrunk on the phone (`lib/photos.js`): a 1600 px JPEG (~300 KB) plus a 360 px thumbnail. Decoding goes through an `<img>`, so iPhone rotation is applied, and EXIF (including GPS) is not uploaded.
  - Private Storage bucket `hunt-photos`, path `<ground id|none>/<owner email>/<id>.jpg`. Read via 6-hour signed links.
- **Rules** (`schema.sql`, new last section): the bucket is private and JPEG-only, max 5 MB. Ground members see photos (like hunts); only their approved owner adds or deletes them.
  - Tested on local Postgres 16 with stub `auth`/`storage` by the new **`web/supabase/rls_test.sh`** (12 checks, plus schema re-run twice).
  - John ran the updated schema.sql in the Supabase SQL Editor (11-12, no errors).
- The demo keeps photos in the browser (`deercast.demo.photos`). Checked with Playwright: live sit → buck → photo (auto-linked, GPS) → viewer → end sit → logged hunt strip → hunt map. A rotated (EXIF 6) test photo came out upright.
- Open: photos are not in the Mon/Thu table backups (`deercast-data` backup.yml dumps tables only). Supabase free plan storage is ~1 GB, a few thousand photos.

## 2026-11-12 — Session 6: hunt map; sightings off the main Map
John: deer trails were cluttering the Map. He wanted them on a map per hunt in the log instead, along with the wind cones at the time, pins, tracking trail and the shot deer's trail, each as a layer he can toggle. He also wanted the shot deer's "where I think it went" shown when tracking.
- **Main Map:** the deer sightings layer (dots and came-from/went trails) is removed. The map key now points to the hunt map.
- **Hunt map** (`web/src/HuntMap.jsx`; Hunt Log → open a logged hunt → **🗺️ Map this hunt**, App overlay `huntmap`). Layer chips, with their on/off state remembered in `deercast.huntmapLayers`:
  - 💨 Wind: the cone at your spot, with an hour slider across the sit. It opens on the hour of the first shot, else the first deer seen. Hourly wind comes from `weather.fetchRange` and the cone is bent by thermals when elevation loads. If hourly wind fails, it uses the start wind logged with the hunt.
  - 🦌 Deer seen: grouped sightings with dashed came-from and went arrows.
  - 🎯 Shot deer: a thin dashed line from the stand to the hit site, then a red dashed arrow (~80 yd) for where it ran. The direction is the hit analysis "ran", else the "went toward" of the matching Deer-seen entry (the shot's `deer` text = `deerText`). The hit site is the tracking hit pin, else the hit analysis, else the sighting spot.
  - 👣 Tracking: GPS and drawn trips.
  - 📍 Pins: tracking pins with their details, plus the recovery spot.
  - 🌲 Stands & bait: other stands, bait, cameras and marks. Your sit spot is always shown.
  - The map falls back to the stand's position for hunts saved without a lat/lon.
- **Tracking map:** the same red "Where it ran" arrow, with an on/off chip (remembered in `deercast.trackRun`). It is found from the analysis or the sighting, including during a live sit (`HuntLogScreen` passes the sighting to `openTrack`).
- Shared Leaflet drawing in `web/src/mapdraw.js` (sightings, shot run, trips). Trip colors now start with cyan and purple, so they don't look like doe yellow or buck orange. Pure helpers in `web/src/lib/huntmap.js`, tested in `huntmap.test.js` (33 JS tests).
- Fixed in passing: `shotPanel`'s `live` parameter hid the live-sit state (now `isLive`), and a dev-mode Leaflet resize after unmount.
- Checked with Playwright on `?demo`: a made-up shot on the demo buck with a tracking trip, blood pins and a recovery; mocked Open-Meteo hourly wind and elevation.

## 2026-11-11 — Session 5: recovery map kept out of the lake (v0.8.2)
John: Hit analysis → recovery sometimes put the probable spots out on Nolin Lake.
- **Cause (confirmed):** water was only ever an *attraction* (meters to the nearest water line, boosted within ~100 yd). Nothing asked whether a cell was *in* the water, so a cell out on the lake still counted as "close to water" and got boosted. Nolin's OSM multipolygon members were also used as separate lines, never joined into rings, and if Overpass failed there was no water data at all.
- **New water rule** (`deercast/recovery.py` + `web/src/lib/recovery.js`, documented in `docs/SHOT_MODEL.md`):
  - `parse_osm`/`parseOsm` + `assemble_rings` join member ways into closed rings, read even-odd (outer minus inner), so islands are land.
  - Open water = `natural=water` / `waterway=riverbank` / `landuse=reservoir`, excluding intermittent ponds. A cell whose center is in open water gets 0.
  - No swimming: if the straight line from the hit site crosses more than 50 m of open water (`SWIM_MAX_M`, computed exactly from ring crossings), the cell gets 0.
  - The zeroed share moves to the last dry, reachable cell on the same bearing (`apply_water`), so a deer running at the lake piles up along the shore. Streams stay attractor lines, wetlands stay passable, and the hunter's water marks (circles) stay attractors. The water pull for shore cells is distance to the shoreline (lake and island rings are in the water lines).
- **Bundled Nolin shoreline** `web/public/data/nolin_water.json` (169 KB, fetched only within 5 km of the lake; built by `tools/make_nolin_water.py`). It is the 514-ft lidar contour from the Fishin Magician depth build: a 5,070-acre ring with 6 islands. It is merged as a union with Overpass, and used alone when Overpass fails.
  - Not used: `data/nolin_shoreline.geojson` (1966 topo digitization). It is 1,366 fragments covering only ~37% of the lake.
  - Limit: the lidar box ends at lat 37.388 / lon −86.098. Upstream of that, the Nolin River and east arms come only from OSM.
- **Map:** no shading over open water. Shore cells are drawn as their dry 5×5 sub-strips (`dryPieces`). If at least 15% of the probability was over water, one line shows: "Spots over the lake were removed — the deer most likely went down along the shore." ("pond / bank" for small water). If the hit site plots in the water, the map says to check distance and direction. The Streamlit page got the same rule.
- Tests: `tests/water_cases.py` (made-up lake split into 3 ways with an island; facing the lake, far bank, lake behind, on the island, stream + small pond + water mark, Overpass failed → bundled Nolin, Overpass + bundled), `tests/test_recovery_water.py` (15) and the JS parity test (fixtures `water` in `shot.fixtures.json`). 56 py + 30 JS passing.
- Screenshot checked with Playwright: a made-up stand ~300 yd inland of Nolin's shore, synthetic Overpass (and Overpass returning 504), mocked tiles and elevation. Shading stops at the shoreline and the top 3 spots are on the shore.

- Hunt Log "Deer seen": the "At bait" drop-down (which feeder or pile) is now an **At a feeder?** on/off toggle (John: which one doesn't matter). It stores `bait: "feeder"` or `""`, and older sightings with a bait name still show it.

- Hit analysis → Arrow: new choice **"Pulled out of deer — no pass-through"** (arrow found, partial penetration). It is handled like "stayed in the deer": less-blood note, bone stop by default, and long waits on lethal hits increased by half. The note says to read the penetration depth and blood color off the shaft. The "Exit is low/high" line is now hidden for both of these choices, since there's no exit hole.

**Open / next**
- Decided (John): keep the lake outline at summer pool. A deer rarely dies out on a drawn-down flat, and one that does is easy to spot from the summer shoreline. No level-aware shoreline.
- John tested all three changes on his phone: looks good.

## 2026-11-10 — Session 4b: fixes from John's first live tracking test
- **"Current location" now means the phone's GPS position.** Before, it silently used the ground's home spot. The Hit analysis also switched it to the first stand and saved that back to the shot. Now starting a sit from Current location saves `lat/lon` on the live sit. Shots get `from_lat/from_lon` (the sit spot → else trip 1's first GPS point → else home). TrackMode takes a separate `stand` point, so the orange S is where you shot from, not the hit site. ShotScreen keeps a shot's own "shot from" (the first-stand default applies to the calculator only). Edit shot has a "Shot from" picker.
- **A recovered deer is logged as a deer seen.** If the sit has no stand sighting within 2 h of the shot (and the shot doesn't name one), a sighting from the recovery's sex is added (Buck / Doe / Button buck → Fawn+buck / else Unknown, note "Added from the recovered deer"). Saved hunts are re-scored. This runs once per shot (`seen_logged`), so it also back-fills John's test hunt the next time he opens the Hunt Log.
- Bow setup: **arrow length** (nock throat to end of shaft) and **balance point** (from the nock throat, tip on) give a live **FOC %**, using `(balance − L/2) / L × 100` (AMO/ATA; balance measured from the nock end or the tip end — `balance_from`, auto-detected for older setups). Classes: <7 low, 7–10 target, 10–15 good for hunting, 15–19 high, 19%+ extreme. `foc()` is in archery.js and archery.py, with a JS test.
- Grounds: the home location takes a **street address or a ZIP** (both on create and on change). `places.geocodeAddress`: US Census geocoder (JSONP; it doesn't allow CORS), with OpenStreetMap Nominatim as the fallback. A Nominatim match that isn't a house-level hit is flagged "approximate" in the toast.
- **Gun setup page** (More → Gun setup): type (rifle / slug / muzzleloader / handgun), make, cartridge or gauge, bullet weight and type, load, muzzle velocity, G1 BC (optional, with a per-type default), zero, sight height, optic, notes. `lib/ballistics.js`: G1 point-mass trajectory (standard air, no wind, RK2), giving velocity, energy and drop at 25–300 yd plus the max range with 1000+ ft·lb. Tested against published .308 168 gr numbers. Guns are stored in the same `gear` doc (`guns`, `active_gun`); Bow setup saves now keep them.
- **Bow or gun everywhere:** `lib/gear.js` lists your bows + guns + generic types. Used for "Hunting with" on the live sit start and past/edit hunt forms (saved as `weapon_id`, `weapon`, `weapon_kind`, `setup` on the hunt), the shot's Weapon (defaults to the hunt's), and Hit analysis (bow: that setup's penetration; gun: energy, velocity and drop at the shot distance, with a warning under 1000 ft·lb). Regulations has a season filter: All / Bow & crossbow / Gun & muzzleloader.
- Netlify retired. With John's OK I deleted the deercast-john project in his Chrome, removed `https://deercast-john.netlify.app/**` from Supabase's Redirect URLs (only the GitHub Pages one is left; Site URL is GitHub Pages), and deleted `netlify.toml`. Note: John's Netlify team now shows no projects at all, so Gigi's Vixen Vault's Netlify site must be under another account or team.
- Wrote handoff prompts for John's other apps: Gigi's Vixen Vault (Netlify → GitHub Pages) and Fishin Magician (Streamlit → web app on GitHub Pages; Supabase's free plan allows 2 projects, so it may share an existing one).
- **GPS path stopping after the app went to the background** (John swiped to the app switcher; iOS Safari doesn't always resume `watchPosition`). The watch now restarts on `visibilitychange`/`pageshow`, a 5 s watchdog restarts it if no fix arrives for 20 s, and `maximumAge: 0`. A gap of over a minute between points is drawn as a thin white dotted line instead of a solid straight segment.

## 2026-11-09 — Session 4: sightings, trail cams, staged shots (web)
**Changed**
- Number boxes (`web/src/NumInput.jsx`): tap selects the value so typing replaces the 0 (iPhone can't select text in type=number inputs). Used for Shot distance/height/last-seen, sighting distance, mark radius, and Bow setup.
- Hunt Log: one "Deer seen" card (From my stand / On a trail cam, time, steppers for Buck, Doe, Doe fawn, Button buck, Fawn not sure, Unknown, doing, bait, where). Each Save is stored in `active_hunt` immediately; the list allows retime/delete. Fawn records: `kind:"Fawn"` + `fawn: doe|buck|unknown` (`huntlog.kindLabel`).
- Trail cameras: new map mark `camera` with an optional `stand_id` (set when added or from the Map's "Trail cameras" list). Cam sightings carry `source:"camera"`, `camera`, `near` ("Stand: X" or null), and the camera's lat/lon. They **count toward `seen`** (forecast check; John: the cams are in the same area). With any cam sighting, `hours[].at` = deer per stand label, and the hunt gets `cam_stands`. `beststand.historyRates` credits a stand with its own sits plus sits where its camera was checked, using `at` so far-off cams don't count (JS + Python updated together, plus a test).
- Shots: "Shot taken" on the live sit, the past-hunt form and hunt edit opens the Shot tab linked by `hunt_id` (live sits now get an `id` at start). The Shot page has **Shot & hit / Shot & missed**; a miss hides the analysis. Result: Still tracking / Recovered / Not found. **Tracking trips** `[{date,from,to,notes}]` record tracking that runs overnight. Save progress any time; the full input snapshot is in `input`, so a shot reopens from My shots or the Hunt Log (delete is there too). `time` is now local (it was UTC by mistake) and `time_iso` is added. Hunt entries show their linked shots; "harvest" comes from a recovered shot (the old field is kept).
- End & save on a sit older than 5 h asks when you climbed down (tracking belongs on the shot, not the sit).
- Tracking trips record what you found and where you left off: blood amount and look, other sign, trail heading, a GPS "left off here" spot (shown on the search map with a dotted trail, plus a "Walk to the last blood" link), distance from the hit, why you stopped, helpers or dog, and notes. When you reopen a shot that's still tracking, the top shows **Where you left off**. When it's done: `found_yd` (recovered distance, or farthest blood). My shots shows trips, hours and blood for learning.
- No schema change: all new fields live in the jsonb `data`.

- **Hosting moved to GitHub Pages** (https://jjpvoskuil.github.io/Deercast/). Netlify's free plan is 300 credits/month at 15 per production deploy, so about 20 deploys. Those ran out on Nov 4, and every push since was "Skipped" (Netlify's period runs Nov 4–Dec 3). Changes: workflow `.github/workflows/pages.yml`, Vite `base` from `BASE`, relative manifest/icons, sign-in `redirectTo` = origin + BASE_URL. In John's Chrome, with his OK, I set Pages source = GitHub Actions and added Supabase redirect URL `https://jjpvoskuil.github.io/Deercast/**` + Site URL. The build time is shown in the menu and More.
- Hunt Log: "I shot at this deer" on each sighting; "Shot taken on this hunt" on every saved hunt; edit/past forms save before opening the Shot page; edit errors are shown instead of hanging.

- Tracking rework (`web/src/TrackParts.jsx`): a saved hit opens with **Tracking & recovery** at the top. That card has a satellite track map (stand, hit site, each trip's spots joined in order, recovery spot), the trip history, and "+ Add a tracking trip (picking it back up)". The shot details and analysis (sections 1–7) sit behind a toggle. Every location field offers **📍 Where I am now** or **🗺️ Pick on map** (tap a satellite map; works later from memory). Trip spots: `marks [{kind: blood|last|bed|lost|arrow, lat, lon}]`; old single `lat/lon` = last blood. Optional exact hit site `hit_fix` overrides the estimate. Recovered: `found_lat/lon`, `found_date/time`, distance auto-computed from the hit, `organs_actual` (what it really hit), `found_notes`. Hunt Log shows an **Open track** card per unrecovered hit with "Pick up the track". The Shot page scrolls its own container to the top when opening a shot.

- **Session flow rebuilt (John: the separate Shot page was clunky).** The Shot tab is gone. In the Hunt Log sit: deer seen → **🎯 I took a shot** (Hit / Missed, time, distance, weapon, which deer). A hit shows a **let-it-lie timer**: time since the shot, plus the recommended wait (`wait_min` from Hit analysis, else general guidance). **▶ Start tracking** opens `TrackMode.jsx`: a full-screen satellite map that records the GPS breadcrumb path (`watchPosition`, ≥4 m steps, accuracy ≤35 m, saves batched every 15 s; Wake Lock keeps the screen on; "Pause path" for a break). It has one-tap pins at your position or by tapping the map (🎯 hit site, 🩸 blood, 🟢 trail start, 🔴 trail end, 🏹 arrow, 🛏️ bed, ❓ lost, 📌 other), each with quick detail chips + notes, saved the moment they drop. Bottom buttons: ⏸ Stop for now (trip ends, track stays open), 🦌 Found it (spot, time, deer, points, weight, what it actually hit, entry/exit), ✖ Call it off (not found, farthest blood). For recreating later: "+ Add a past trip", ✏️ Draw path (dashed), tap-to-place pins with an editable time. The Log sheet lists trips and pins. The Hunt Log shows each shot at its stage plus **Open track** cards; past hunts use the same panel. Hit analysis (the old Shot page) now opens over the session and merges its fields into the shot (`patchShot`); More → Shot analyzer is the stand-alone calculator. Shot record: `trips [{id,start,end,path[[lat,lon,t]],drawn,stopped,notes}]`, `pins [{id,kind,lat,lon,time,trip,details,notes}]`, `recovery {...}`. Older `tracking` records are converted by `normalizeTrack`. `TrackParts.jsx` was removed.

- Follow-ups: Draw path works before any trip exists. Trip date/times can be edited in the Log. "Stop for now", "Call it off" and "Pick up the track" (new start sheet) each take **Now or an entered date & time**. Stop reasons are multi-select (`stops[]`, plus a joined `stopped` string). Saving a new hit opens Hit analysis straight away. The path is saved when the phone locks or the app is switched.

**Open**
- iPhone Safari pauses GPS when the screen locks or the app goes to the background, so the breadcrumb only records while Deercast is open on screen. Wake Lock keeps the screen on. A native app would be needed for background tracking.
- John: re-add the app to his home screen from the new address (delete the old Netlify icon).
- John to correct his last hunt in the app: Edit the hunt's end time → Shot taken → hit, Not found, two tracking trips (that evening until 8 PM; next day 6:30 AM–1 PM).
- Grounds-read RLS fix / Matt creating a ground: still unconfirmed.

## 2026-11-04 — Session 3: full migration to the web app (v0.8)

John decided to move everything to the new app. He stopped using the Streamlit app, so a single cutover import is safe.
- **Data layer** `web/src/lib/db.js`: one API with two backends, Supabase and a browser-only demo (`?demo`). App-level `save()` reloads the data and shows a toast.
- **Schema v2** (`web/supabase/schema.sql`, re-runnable, upgrades v1):
  - write policies: own hunts/gear/shots/active hunt; members edit stands and marks; owners manage grounds; admins manage app users and the punch list
  - `leave_ground()`; hunts and shots survive a ground delete (`on delete set null`)
  - verified on local PostgreSQL 16 for an outsider, signed-out, John (admin/owner) and Matt (member)
- **Screens ported:**
  - **Hunt Log:** live sit with clock and countdowns, 0-default quick entry, groups, where; past hunts; edit/delete; per-hour scoring with archive weather for old dates; validation chart.
    - John's request: **"Time seen"** on the live sit (Now by default; type the time in after watching deer), and **every sighting's time is editable** in the live sit, past-hunt entry and hunt edit.
  - **Shot & Recovery:** vector deer view with tap and nudge, outcomes, sign/bone choices, arrow-path diagram, search map (terrain + OSM water/woods + marks), timing and weather alerts, tips, saved shots.
  - **More:** Grounds (switch/create/rename/home by ZIP or GPS/members/leave/delete; admin app users), Bow setup, Regulations (KY data generated from Python), Development punch list with export.
  - **Map editing:** add a stand or mark where you tap, edit/center/delete stands, bait "Filled today", delete marks, and "Forecast this pin".
  - **Best stand** shows the score breakdown (activity × wind fit × history).
- **Parity tests:** 24 JS tests against Python fixtures cover the model, hunt log, archery, shot (1,815 traces) and recovery.
- Streamlit shows a "Deercast has moved" banner and is a backup only.
- **Cutover:** schema v2 plus a fresh import (2 users, 1 ground, 6 hunts, gear, 17 punch-list items) in one file, sent to John, not committed.
- John to turn off Netlify's **Powered by Netlify** badge (Project configuration → General). It covered the tab bar text.

- **Done the same day:**
  - John ran the cutover SQL (via "Run and enable RLS"; Supabase's checker doesn't see RLS enabled inside a DO loop) and checked the app.
  - He turned off the Netlify badge.
  - He **deleted the Streamlit Cloud app**, revoked its GitHub PAT, and removed the Streamlit redirect URI from the Google client.
- **Backups:** a GitHub Actions workflow in `deercast-data` (Mon & Thu + manual) writes every table to `backups/supabase/`. Each run is a commit, and it also keeps Supabase from pausing.
  - `web/supabase/make_restore.py` turns a backup back into SQL; the round trip was tested identical on local Postgres.

- **Bug (found by Matt):**
  - **Problem:** non-admin, actually anyone, couldn't create a ground. The app saves with an upsert (INSERT … ON CONFLICT DO UPDATE), and Postgres also checks the SELECT policy on the new row. `grounds read` used `is_member(id)`, which looks the ground up in the table, so a brand-new ground failed.
  - **Fix:** the policy now checks the row itself (owner or member, and approved).
  - Reproduced and verified on local Postgres. The policy file was sent to John to run.

**Open / next**
- Matt: confirm his Google sign-in works on the new app.
- Later: calibrate the model weights (≈30+ logged hours); retire the Streamlit app once John is comfortable; then FP1.0 planning.

---

## 2026-10-30 → 11-04 — Session 2b: web app pilot (Map screen on React + Supabase + Netlify)

John wants a more polished, real-app feel than Streamlit. If the pilot works he'll move Deercast, and then his FP1.0 finance app, the same way.
- **Decisions:**
  - Stack: React (Vite) + Leaflet. Supabase Auth with the Google provider (reuses the existing Google OAuth client, plus the Supabase callback URI). Data visibility is enforced by RLS. Hosted on Netlify from GitHub.
  - Plain HTML/JS was rejected as too messy past one screen.
  - The Map was the first screen: it gains most from no reruns, and it is read-only, so it's low risk.
  - Python stays the source of truth: the web copy is a snapshot until we re-import.
  - For FP1.0: Python data pulls and scoring stay in GitHub Actions and write to Supabase. On-demand Python needs a small service, since Edge Functions are TypeScript only. Also noted for FP1.0: IBKR gateway needs a server, Polygon commercial licensing, and Netlify over Vercel Hobby for commercial use.
- **Built (`web/`):**
  - Full-screen map updated in place. Bottom sheet with wind, Live/Forecast hour, stand wind check, toggles (Scent cones / Thermals / Drift field) and map key. Also compass, locate, tap-to-test, ground picker, sign-out, and a home-screen manifest and icons.
  - JS ports of scent.py and terrain.py with a parity test against Python fixtures. Gotcha: suncalc 2.x returns altitude in **degrees**.
  - `supabase/schema.sql`: app_users allow-list, `is_member()`, select-only policies, anon revoked.
  - `make_import.py`: private import, sent to John as a file and never committed.
  - `netlify.toml`: base `web`, skips the build when `web/` is unchanged, noindex/security headers.
- **Setup John did:**
  - Supabase project `deercast` (East US Ohio, Free plan, GitHub repo link skipped). Google provider on. Import result: 2 users, 1 ground, 4 hunts.
  - URL config: Site URL + `https://deercast-john.netlify.app/**`.
  - Netlify project `deercast-john`. New projects default to **Private**, so it had to be set to Public under Visitor access. Base directory `web` was entered in the UI.
- **Look & feel (11-04):**
  - Design canvas "Deercast look & feel" (claude.ai artifact) explored Blaze / Timber / Topo. John chose **Blaze**, made warmer and lighter, in two variants: **Light** (warm stone) and **Soft** (warm charcoal).
  - **Auto switch:** Soft from 30 min before sunset until 30 min after sunrise at the ground's home (`web/src/lib/theme.js`, tested).
  - **Manual override:** the sun/moon button flips the theme until the next automatic switch. The menu → Appearance offers Automatic / Light / Dark ("always").
  - All colors and fonts are tokens in `web/src/styles.css` (`[data-theme]`), so every future screen uses them.
  - Fonts: Barlow + Barlow Condensed. Stroke icon set in `web/src/Icon.jsx`.
  - Bottom tab bar added (Forecast / Map / Hunt Log / Shot). The non-Map tabs say "coming next".
  - `?demo` URL shows the made-up demo data only.
- **Forecast screen (11-04):**
  - The model is ported to JS once (`web/src/lib/model/`), checked against Python on 15 days of synthetic weather: 359/360 hours identical, one 0.1 rounding difference. Sun, moon and solunar times agree within about 1 s.
  - The screen has: day chips (best score per day), a hero card (best score + rating, AM/PM best windows, 24 h bars with legal hours colored, temp/wind strip, tap an hour for details), Best stand (Morning/Evening), Conditions (rut phase + editable peak date with the agency source, moon, pressure, temperature, wind), "Why this score?" factors, the 14-day list with confidence dots, and Refresh.
  - The forecast is cached on the phone, so the app opens instantly.
  - The tab bar now switches between Forecast and Map (the map stays loaded). Hunt Log and Shot say "coming next".
  - John asked that **every** page come over: Hunt Log, Shot, Bow Setup, Regulations, Grounds, Development.
- **Live:** https://deercast-john.netlify.app. John confirmed sign-in and that the map looks good on his iPhone.
- **Data correction:** `data/users/25bf8e1a2393` is the pre-Google `local` placeholder backup (claim_local copies it), not Matt. Real log = 4 hunts, about 12 h. Matt has logged nothing yet.
- The Supabase free plan pauses after 7 idle days (restore from the dashboard). There are 2 free projects per account.

**Open / next**
- John: side-by-side comparison with the Streamlit Map (feel, speed, anything missing).
- If the web version wins: add editing (stands and marks, needing insert/update RLS policies), then decide the data source of truth (move Streamlit's storage to the same Supabase tables, or finish the migration screen by screen). The Forecast model needs one deliberate port (JS or a Python API), not two copies.
- Re-run `make_import.py` whenever the web copy needs refreshing.

---

## 2026-10-30 — Session 2: punch list (v0.7.1 → v0.7.2)

John confirmed: Google sign-in is set up, works from the iPhone home-screen app, and Matt Klein is added (App users + Lewis/Klein member).
- v0.7.1 (between sessions): added `httpx`, which Authlib's Starlette client needs for `st.login` on Streamlit Cloud.
- **Map flicker with Thermals / Drift field** (bug): in Live mode the thermal phase used `datetime.now()` to the second. Sun altitude moves continuously, so cone and arrow geometry changed on every rerun. st_folium keys the component on a hash of the map JS, so it remounted, reported center/zoom, and that reran the script, in a loop. Fix: live `when` is snapped to the 10-minute step the live wind already refreshes on. Regression test `tests/test_map_stable.py` (moving sun, drift field + tap cone on, asserts an identical map hash across reruns). **Rule:** anything drawn on the map must be deterministic between reruns.
- **Hunt Log "How many" defaults to 0** (live sit): 0 is now an option and the default. The +Buck/+Doe/+Fawn/+Unknown buttons are disabled until a number is picked, and the count resets to 0 after each sighting so nothing is logged by accident. The "Several deer together" counts already started at 0.
- Tests: 41 passing.

**Open / next**
- Calibrate factor weights: waiting for ~30+ logged hours.
- John to confirm on the phone that the map stays still with Thermals + Drift field on.

---

## 2026-10-27 — Session 1d: multi-user + hunting grounds (v0.7.0)

John asked for multiple users with Google sign-in, plus the ability for each user to use their own grounds or shared grounds, each with its own ZIP/location.
- **Sign-in:** Streamlit `st.login` (Google OIDC; `[auth]` secrets; `Authlib` added). Access is an allow-list in `users.json`. `ADMIN_EMAIL(S)` from secrets are always admins. Non-listed Google accounts see a "not set up" screen. Password mode remains as a fallback until `[auth]` is configured.
- **Grounds (`deercast/accounts.py`, `app_pages/grounds.py`):**
  - A ground = name, owner, members, and a home location (lat/lon/label/state/zip).
  - Stands and features are per ground. Hunts, active hunt, gear and shots are per user, with hunts and shots tagged `ground_id`.
  - The picker popover sits at the top of every page. Switching grounds jumps the forecast, map and regs to that ground's home.
  - The Grounds page covers switch, create (ZIP or current location), rename, set home (ZIP or current location), add/remove members, leave, and delete. Admins also manage App users.
- **Sharing semantics:** the map's sightings and Best stand history use all members' hunts on the ground (`ui.ground_hunts`). Each person's Hunt Log and validation show only their own hunts on the current ground.
- **Migration:**
  - On the first admin sign-in, the single-user files become ground **"Lewis/Klein Property"**, owned by the admin, with home at the stand centroid.
  - Personal files go to the admin's user folder. The legacy files are kept as a backup.
  - If this first happened in password mode under the placeholder `local`, the first Google admin sign-in **claims** it (`accounts.claim_local`).
- `ui.load/save` resolve paths by scope. Shared files re-read every 90 s so members see each other's edits. A rare lost update is possible if two people edit the same ground file within seconds (GitHub sha retry = last write wins).
- **Fixed:** recursion (grounds → current ground → grounds). The ground picker radio is keyed per ground.
- `docs/GOOGLE_SIGNIN.md` = John's setup steps (Google Auth Platform: Branding, Audience/test users, Clients → Web app, redirect `https://<app>.streamlit.app/oauth2callback`; secrets).
- Tests: 39 passing (incl. migration, claim, and member-visibility tests). The Google flow itself can't be exercised in the sandbox.

**Open / next**
- John: set up Google sign-in per docs/GOOGLE_SIGNIN.md, sign in, and add Matt Klein (App users + Lewis/Klein member). Confirm on the iPhone, especially Google sign-in from the home-screen (standalone) app.
- Watch for: the Google redirect inside Streamlit Cloud, and the iOS standalone-mode cookie.
- Calibrate factor weights (needs ~30+ logged hours).

---

## 2026-10-27 — Session 1c: backlog round (v0.6.0)

Cleared John's open punch-list items plus two he reopened:
- **State-agency peak rut dates** (`deercast/rut.py`):
  - KY = Nov 15, mid-November per UK Forestry Extension. Previously the latitude rule gave Nov 14.
  - TX uses TPWD regions, AL uses WFF (north ~Dec 30, rest ~Jan 28), MS uses MDWFP (Delta Dec 10 → SE Feb 1), GA uses the DNR rut map.
  - FL, LA and SC are approximate; other states use regional averages.
  - The state comes from the ZIP or an FCC lookup. The sidebar shows the source with ✅ (agency) or ≈ (approximate). Changing the date is an override, with a Reset button.
  - I didn't use an aggregator table (bigbuckregistry): it has no primary citations and contradicts UK Extension and TPWD.
- **Thermals on scent cones** (`deercast/terrain.py`):
  - Slope comes from Open-Meteo elevations at 5 points per stand. The phase comes from sun altitude: morning uphill once the sun is >15°, evening downhill below ~8°, switching in between.
  - Thermal pull is 0–3 mph depending on slope, combined with the wind. Cones bend and widen, and the stand wind line describes the thermals.
  - Map toggles: Scent cones / Thermals / Drift field.
- **Wind field grid → scent drift field:** 6×6 arrows over ~0.5 mi around the map center (8×8 elevation grid). Orange is wind-driven, purple is thermal-driven, yellow is switching. Wind is a single value per map because forecast models don't resolve wind variation inside a property; terrain is what varies.
- **Best stand for tomorrow** (`deercast/beststand.py`, on the Forecast page):
  - Picks a day, defaulting to today, or tomorrow after 5 PM.
  - Ranks stands for the Morning (legal light–11 AM) and Evening (2 PM–legal end) sits.
  - Score = mean of the top-3 forecast hours × (0.35 + 0.65 × scent fit) × history.
    - **Scent fit:** the share of legal hours where wind plus thermals send scent opposite the stand's good-wind direction.
    - **History:** logged deer/hour at that stand for that session, shrunk toward a baseline pooled across stands and toward 1 deer/hour (K = 4 h).
  - Each stand gets one-line reasons.
- **Home-screen polish:** Deercast icon (`tools/make_icon.py` → `static/`), favicon, and tags for the iOS title, full-screen standalone mode and theme color, injected via `ui.add_home_screen_tags()`. `server.enableStaticServing = true`. John needs to re-add the home-screen icon once.
- **Bug fixes:** `st.cache_data` was caching failed network lookups. A failed elevation, OSM or state lookup was stuck for 1–30 days. These now raise inside the cached function so failures retry (convention noted in CLAUDE.md).
- v0.6.1: The **Day detail** chart has an aligned hourly weather strip under the score bars (`deercast/daychart.py`): temp line (°F labels every 3 h), wind arrows pointing where the wind blows (size ∝ speed, mph labels), rain-chance bars over a cloud-cover band, and a pressure line (inHg) with the 3-hour trend. Tapping a score bar shows all values for that hour. There's a "Show hourly weather" toggle. Checked visually at phone width (rendered with Chromium from npm `@sparticuz/chromium`, since kaleido's Chrome download is blocked in the sandbox).
- v0.6.2: Home-screen icon fix. John re-added the app, but the icon and name were unchanged: Streamlit Community Cloud wraps the app in an outer page, and iOS reads the icon only from that **top** page. `ui.add_home_screen_tags()` now writes into `window.top.document` (same origin), removes Streamlit's default apple-touch-icon, and probes for where the static icon is actually served (`/~/+/app/static/…` on Cloud, `/app/static/…` locally), falling back to an embedded data URI. Verified in headless Chromium with a simulated Cloud nesting. The Development page has a **📱 Home-screen icon check** that prints what was set.
- v0.6.3: Cloud fix. John saw ~100% cloud at night that didn't match the sky. Open-Meteo **total** cloud cover counts thin high cirrus (stars show through). The app now also fetches low/mid/high cloud. `sky_pct` = low+mid combined (1−(1−L)(1−M)) is the overcast measure, used in the chart's solid band and in the model's cloud factor. High cloud is a faint band above it. The Rain/overcast row has a 0/50/100% scale, and hover shows 'overcast X% (+high Y%)'.
- v0.6.4: John still saw '100% overcast, no faint band' at 9:30 PM under partly cloudy, starry skies. Cause: `ui.cached_hourly` kept serving the pre-v0.6.3 forecast (total cloud only). `st.cache_data` keys on the cached function's own source, which hadn't changed. Fix: forecast caches are now keyed on `weather.SCHEMA` (=2), and this must be bumped whenever weather columns change (convention added to CLAUDE.md).
- Tests: 36 passing.

**Open / next**
- John to confirm the cloud row now splits overcast vs high cloud.
- John to confirm the icon on the phone (Development → Home-screen icon check should show 'top page: icon + name set ✓').
- Calibrate factor weights: stays open until there are ~30+ logged hours.
- The Google Maps basemap punch-list item was deleted at John's request.
- Verify on the live app:
  - static icon path `/app/static/apple-touch-icon.png`
  - Open-Meteo elevation calls (sandbox can't reach them)
  - drift-field appearance on the phone
- Possible next: approach-direction stats per stand from sightings (by time of day and wind) to refine Best stand.

---

## 2026-10-27 — Session 1b: field-test fixes (v0.4.1 → v0.5.0)

John's first test sit (John's Stand, 3:17–7:49 PM, 74°F, wind SE 1 mph, scores 1.5–6.3, no deer) logged cleanly. Fixed his punch-list items:
- **Past hunt save crash** (High bug): `int(NaN)` from an empty count cell in the old data_editor. The past-hunt and live sighting entry was rebuilt with no spreadsheet editor: a "How many" button row (1–10), optional activity and bait, then tap +Buck/+Doe/+Fawn/+Unknown. Sightings are listed with ✖ to delete.
- **Rut date for past seasons:** `scoring.rut_peak_for()` uses the rut of the date's own season. A 2025 hunt is scored against the 2025 rut, and January uses the previous November. This was also a latent bug on the Forecast page.
- **Live hunt clock:** a client-side JS clock (`deercast/clock.py`) counts up time on stand every second. It also counts down to legal light and sunrise for a morning hunt, or sunset and the end of legal light for an evening hunt. Morning vs. evening comes from the start time relative to mid-day. The clock also shows before a hunt starts. The forecast for this hour and the next 2 hours is shown while hunting.
- **Stays logged in:** a signed token in the URL (`?k=`) survives Safari reconnects. There's a Log out button. John needs to log in and then re-add the home-screen icon once.
- **Score colors** are now red = poor → green = best, on both the heatmap and the day bars. All charts are locked: no zoom, pan or rescale.
- **Shot page:** a new "Arrow" input (pass-through recovered / not found / stayed in the deer / not sure) changes the bone default, blood expectations and wait time.
- **New Bow Setup page:** setups with IBO/rated speed, draw weight and length, arrow weight, and broadhead. Shows estimated fps, KE, momentum, a bone-penetration rating, and a flight-time vs. sound table. The active setup feeds the Shot page and sets the default answer to the bone question.
- Switched from the deprecated `components.html` to `st.iframe` (`ui.html_frame`). Fixed a crash when saving a bow setup (the selectbox state was set after the widget was drawn).
- v0.5.1: Past hunts — **deer seen together in one entry** (Bucks/Does/Fawns/Unknown counts + one Add, e.g. 1 doe + 2 fawns). Records share a `group` id; shown as one line everywhere (`huntlog.group_sightings`). Also available on the live sit under 'Several deer together'. After **Save past hunt** the form clears (keeps 'Where') and a confirmation shows.
- v0.5.2: Sightings record **where**: direction from stand (8-pt), distance (yd), came from, went toward (all optional). Map position is computed from the stand (`huntlog.locate`) and stored as `lat`/`lon`. New **Deer sightings** layer on the Map (orange = buck, yellow = doe, tan = fawn; dashed = approach, solid + arrowhead = departure).
- v0.5.3: **Edit logged hunts**. ✏️ Edit opens an inline form in the hunt's entry for where, date, start/end, notes and harvest. Deer can be removed or added (with where/came-from). Save re-scores the hunt, keeps its id, moves sighting times to the new date, and re-places sightings from the (possibly new) stand. Delete now asks for confirmation. The editor's widget state is opened and closed via pending flags (`_ed_open` / `_ed_close`).
- v0.5.4: The live hunt form resets after **End & save** or **Discard**: notes, harvest and the sighting pickers clear (`_live_reset` pending flag), and the page shows "Hunt saved — ready for the next one." The past-hunt form already cleared its notes.
- v0.5.5: Map page explains itself. Under the map, a one-line wind check per stand (e.g. "Wind from N 7 mph — ✅ John's Stand (good: NE, N) · ❌ Hunting Shack (good: NE)") and a **🗝️ Map key** expander covering stand colors, compass and scent cones, bait/water/cover/bedding marks, and sighting symbols.
- Tests: 29 passing.

**Open / next**
- Later: sighting pattern stats per stand (common approach directions by time of day / wind), which would feed 'best stand for tomorrow'.
- John to mark done on the punch list: past hunt save, past entry UI, arrow not recovered, score colors/fixed chart, time out, hunt timer, countdown, bow setup. (Also the old seed item "Hunt log: record sightings", which v0.4.0 delivered.)
- Remaining backlog: state-agency rut dates (High), thermals on scent cones (High), calibrate weights (after ~30 logged hours), best stand for tomorrow, Google basemap, wind grid, PWA icon.

---

## 2026-10-27 — Session 1: v0.1 scaffold

**Built**
- Full app scaffold: Forecast, Map & Wind, Development pages; password gate (`APP_PASSWORD` secret).
- Activity model v0.1 (`deercast/scoring.py`, documented in `docs/MODEL.md`): diel curve, rut/season curve vs. peak breeding date, temperature (heat + 24 h change), pressure (level + 3 h trend), wind, precip (incl. post-rain clearing), cloud, daily moon phase, solunar. Hourly factor breakdown shown in-app.
- Weather: Open-Meteo, 15 days (today + 14) plus previous 24 h for trends. ZIP lookup via zippopotam.us.
- Map: Esri satellite / OpenTopoMap / OSM, stand pins with good-wind directions (green/red by current wind), live or 48 h forecast wind, scent cones from all stands and a tap-to-test pin, "Forecast this pin", GPS locate button.
- Punch list with seed backlog; storage via GitHub Contents API to a private data repo, local fallback.
- Tests: scoring sanity + headless render of all pages + storage (21 passing).
- v0.1.2: storage = private GitHub repo `deercast-data` (Supabase backend retained as option); punch-list export on the Development page for session handoff.
- v0.1.3: compass rose on the map (top-right, north-up) with an orange wind arrow pointing downwind (scent travel) + wind caption (`deercast/compass.py`).
- v0.2.0: Map always opens on Satellite (folium was showing the last-added base layer, Streets); satellite overzooms past z19 instead of blanking. New **Regulations** page: FCC county lookup → KY 2026-27 zone, seasons (open/closed, days to open), today's legal hours, zone + statewide bag limits, CWD rules for the 23 surveillance counties, official links. Replaced deprecated `use_container_width`; pinned streamlit <2.
- v0.2.1: John's stand is in **Hart County**. Default location moved to Cub Run town center (37.3006, -86.0608, Hart Co.) — old default point sat near the Hart/Edmonson/Grayson line. `ui.DEFAULT_COUNTY = "Hart"` is the regs fallback; sidebar has a 🏠 Back to home button.
- v0.3.0: **Shot & Recovery** page (`app_pages/track.py`): 3D ellipsoid deer anatomy, rotatable shooter's-eye view (angle select-slider, left/right side, buck/doe, vitals overlay), tap-to-place crosshair + nudge buttons, downward angle from stand height/distance, ray-cast organs hit with bow bone-stop alternate outcome, evidence/reaction inputs (sign can override geometry), survival/wait/distance, arrow-path top+side diagram, search-probability map (stand → hit site by bearing+distance, run direction, Open-Meteo terrain), start-tracking time, rain/heat alerts, tips, save to `shots` log. Model doc: `docs/SHOT_MODEL.md`. New deps: matplotlib, streamlit-image-coordinates, pillow.
- v0.3.1: Recovery map now weights **water and heavy cover** (John: wounded deer head to water/thick cover to die). OSM Overpass water/woods (ways + multipolygon relations, cached 7 d) + hunter-marked water/cover/bedding circles on the Map page (`features.json`). Per-outcome water/cover bias; drawn on the recovery map. Overpass not reachable from sandbox — verify live on Streamlit.
- v0.4.0: **Hunt Log** page — live sit tracking (start/stop stored in `active_hunt` so it survives reloads; quick +Buck/+Doe/+Fawn/+Unknown buttons; editable activity/bait/notes), past-hunt entry, per-hour forecast score snapshot, weather snapshot, and **forecast validation** (deer/hour by score band chart, Spearman ρ, plain-English verdict, re-score button). **Bait & food marks** on the Map: broadcast feeder, shelled corn pile, ear corn pile, other food, with last-filled date and 'Filled today'; baiting-rule reminder. Bait marks excluded from recovery weighting.

**Decisions**
- Weather provider: Open-Meteo (free, no key, 16-day hourly).
- Map: Folium + Esri satellite instead of Google Maps (Google needs a paid API key + custom component). Google basemap is a punch-list item.
- App repo is **public**, so stands/punch list must not live in it. Briefly switched to Supabase, then John chose the **private GitHub repo `jjpvoskuil/deercast-data`** (already created, PAT set). GitHub is the primary backend; Supabase code kept as an option.
- Primary device is iPhone (Safari, Add to Home Screen); Mac is for development review only.
- Claude pushes directly to `main` using the Claude GitHub connection (no PAT needed for Claude).

**Open / next**
- John: deploy on Streamlit Cloud, set `[storage]` + `APP_PASSWORD` secrets, test on iPhone.
- Done: Claude's GitHub app has read access to `deercast-data` (verified — private, `main` exists); new sessions can read `data/punchlist.json` directly.
- KY regs data (`deercast/regs/kentucky.py`) is for 2026-27 — must be refreshed each summer when KDFWR publishes the new guide. Zone list = 301 KAR 2:172 (2024) + 2026-27 reassignments from the KDFWR 2025-26 Deer Report; verify against the official zone map.
- Shot page: validate outcome tables/wait times with John's experience; add deer-size scaling; record recovery result per saved shot for calibration; test tap accuracy on iPhone.
- Add other states' regulation data as needed (currently link-out only).
- Default rut peak is latitude-based (KY ≈ Nov 14) — replace with state-agency table.
- Model weights are literature/hunter-knowledge priors, not yet calibrated — Hunt Log now collects the data; fit weights once ~30+ hours are logged.
- Possible next: bait-site activity stats from the log (which feeder/pile draws deer at what hours); flag bait sites not filled in N days.
- Live weather wasn't reachable from Claude's sandbox; first real-data check happens on Streamlit.

## 2026-11-11 — new home-screen icon
- New icon (John picked it in the Fishin Magician session): Voskuil Outdoors patch look shared by both apps — dark forest field, orange band with stars, cream "VO" medallion, the same deer without its old ring. Generator lives in Voskuil-Fishin-Magician `web/tools/make_icons.py`. Copied into `web/public/` (192/512/180/64) and `static/`.
