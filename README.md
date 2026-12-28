# Myhill TV

One set, five stations. Watch at [tv.myhill.net](https://tv.myhill.net/), or open [the local preview](http://127.0.0.1:8788/). Start with the weather and press CH +. For a different way in, press CH −.

## Run it on this Mac

Use Node 24 and npm from the project root. The project has no database, keys or private journal dependency.

```sh
cd /Users/simon/Developer/myhill-tv
npm ci
npm run build
npm run preview
```

That starts the production bundle and the Pages Function on 127.0.0.1:8788. Stop it with Control-C. For development, run `npm run dev` on 127.0.0.1:5186. Both call the same weather code. The development server uses a memory cache. The preview uses the local Workers cache. Keep both on loopback.

- Press CH − or CH +, or focus the remote and use the down or up arrow. Space activates the focused button. The tuner replaces the URL. A shared channel link joins the current broadcast.
- Hold freezes the picture. Prev and Next revisit shots in the held minute. Rejoin jumps to now. Reduced-motion visitors start held. Full expands the set and Exit restores it.
- Guide snapshots the listing. Select a row to tune live, use Copy link, or open the 12-hour Bethesda forecast. Press the amber channel display for an on-screen station and clock readout. Discovery is stored on this origin under `myhill-tv.discovered.v1`. Use a private browser window to see the opening lineup again.
- On 03, press the speaker button to start music. Guide contains the track name, volume, Skip and a music selection control. Volume and music selection are saved in this browser. The Station schedule selects a quieter rotation at night. All tracks and Late night are available at any hour. Playback continues on Hold and while working in another tab, subject to browser media policies. Switching away fades the audio, coming back resumes it. Every new page load starts quiet. The audio follows your session so you can skip without changing the shared picture.

## Local review

With the development server running, try these fixed moments. The production build ignores both clock and sample switches.

- [Walk promo](http://127.0.0.1:5186/?sample&at=2026-12-28T23:14:51Z)
- [The Puddle Relay](http://127.0.0.1:5186/?ch=08&at=2026-12-28T23:15:00Z)
- [Lost and Found](http://127.0.0.1:5186/?ch=08&at=2026-12-28T23:16:00Z)
- [Midnight](http://127.0.0.1:5186/?ch=08&at=2026-12-29T05:00:00Z)

Use an ISO UTC timestamp for `at`. Use `sample` on 03 for dates outside current weather coverage. Hold and step work at fixed times. In live mode the device clock sets the picture, with Eastern calendar labels regardless of visitor location.

### Season one spoilers

On [Wednesday](http://127.0.0.1:5186/?ch=73&at=2026-12-30T23:14:33Z), the receiver shows Thursday’s file. Compare [Thursday’s item](http://127.0.0.1:5186/?ch=17&at=2026-12-31T23:14:11Z) with [Thursday’s camera](http://127.0.0.1:5186/?ch=22&at=2026-12-31T23:14:33Z). The same Agenda component supplies both transmissions. Change the date through January 3 to follow the rest of the week. The season repeats with fresh dates every Monday. Every other minute the final cue shows a clerk’s addendum, an infrared lot survey and an operator’s log. Open Guide on an unlisted station for Field Notes. Save observations on the appropriate cue and look for two or three with matching dates. Notes stay in this browser and retain up to 63 station-date entries.

The four pitches held for later are 31 Second Hand, 44 Estate Sale, 56 Hold Music and 99 The Other Channel. MetroBoard remains a possible listed station. None are registered.

## How it works

- `src/station.ts` holds station order, cue sheets, time formatting and discovery. `src/main.tsx` drives the set, visible clock, fetch policy, snapshot and dialog. `src/Broadcast.tsx` isolates failed renders and records successful unlisted tunes.
- `src/Local.tsx`, `src/forecast.ts` and `src/weather.ts` render provider forecasts, compare periods and rank the next six walk windows. A walk pick is an editorial preference. Consult the NWS link in Guide for current warnings.
- `functions/api/weather.ts` resolves the fixed Bethesda point with a five-second upstream budget. It validates the NWS hourly feed, refreshes after ten minutes, stops recommending walks on delay, and expires cached forecasts after one hour or lost coverage. The browser sees no-store responses. There is no location prompt or arbitrary upstream parameter.
- `src/Pixel.tsx` renders the two illustrated shorts on alternating minutes. The pilot uses SVG and The Puddle Relay uses a single six-panel WebP. `src/episodes.json` is empty by design. See [Publishing](PUBLISHING.md) for the clearance and derivative workflow.
- `src/story.ts`, `src/Hidden.tsx` and `src/Lot.tsx` hold the weekly records, council, receiver and security camera. All illustrations are local SVG.
- `src/music.tsx` and `src/tracks.ts` program 14 original Sound instrumentals, with native media controls where the browser supports them. The full rotation is 26m48s. From 8 pm to 7 am ET the nine-track rotation is 17m08s. The selection changes at the next track boundary. Only the playing track loads. Public files are checked against the build inventory.

## Verify

```sh
npm run check
TZ=UTC npm test
TZ=America/New_York npm test
npm run build
npx playwright install chromium webkit
```

Keep both local servers running for the commands below. The main browser suite uses a live NWS response and needs network access. Other checks inject failures or sample data. Use an empty output directory for screenshots.

```sh
export OUT="$(mktemp -d)"
export WORK="$(mktemp -d)"
npm run test:browser
node tests/preview.mjs
node tests/aircheck.mjs
node tests/screens.mjs && node tests/sheet.mjs
node tests/real.mjs
node tests/soak.mjs http://127.0.0.1:8788/
```

The soak deliberately blocks weather, plays music and switches away and back. It takes 15 real minutes. Keep the preview unchanged while running it. Use a fresh launch for final device and hosting checks.
