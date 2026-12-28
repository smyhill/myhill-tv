# Myhill TV publishing notes

Simon approved the first public deployment and the TV DNS record. Treat a hosting preview as public and obtain specific open-web clearance for any new PixelCam images.

## A new six-shot episode

1. Have Simon clear each image specifically for the open web. PixelCam sign-in publication, favorites and sharing do not grant that clearance. Never connect the set to PixelCam. Keep originals, notes and approvals outside the project, including outside the Git directory.
2. Place only six cleared JPEG copies in a separate folder as 1.jpg through 6.jpg in story order. Look closely for faces, reflections, tags, plates, visible addresses and recognizable routes. Replace revealing shots. Do not copy original filenames, dates, telemetry, coordinates, notes or internal IDs into the episode.
3. Run the command below from the project folder. Replace the example folder and slug. Use a neutral, unique slug. The tool creates a new review directory next to the copies and prints a manifest entry. It honors orientation, fits within 1280 × 960 and exports metadata-free WebP. A pre-existing review folder stops the command.

```sh
node scripts/prepare.mjs same-tree /absolute/path/to/cleared-copies
```

4. Inspect all six final images. Only after approval, copy the six WebPs from the review folder to `public/frames/`. Add the printed object to the array in `src/episodes.json`. Fill in the public title and a plain description of every frame. An optional `caption` can be up to 42 characters. Keep `kind` set to `photo`. Build validation rejects unexpected fields and file paths, duplicate slugs, missing images, unsupported metadata and unexpected files in public.
5. Run `npm run build`, inspect `dist`, then review a minute on 08 in `npm run preview`. Check every image with Hold and Next, including phone crops and Guide descriptions. Verify in Network that no journal, storage origin or original is requested. The empty list runs the two illustrated shorts. With entries, the minute chooses an episode in manifest order.
6. For withdrawal remove the entry and its six derivatives. Rebuild, arrange an approved replacement deployment, purge affected caches and check earlier previews and build URLs. Public copies may have been saved elsewhere.

## Production releases

The `myhill-tv` Cloudflare Pages project uses Direct Upload from this Git repository. Its production branch is `main` and its compatibility date is `2025-10-01`. Porkbun serves the single `tv.myhill.net` CNAME pointing to `myhill-tv.pages.dev`. Normal releases reuse that record.

Run from the project root after verifying the intended commit locally.

```sh
npm ci
npm run build
TZ=UTC npm test
TZ=America/New_York npm test
npx wrangler pages deploy dist --project-name myhill-tv --branch main --commit-hash "$(git rev-parse HEAD)" --commit-dirty=false
```

The upload includes the root `functions` directory. Routing dispatches `/api/weather` to the NWS forecast function and `/music/*` to the MP3 byte-range handler. On the production domain, verify the certificate, all five station links, live weather, music start and a two-byte MP3 request that returns HTTP 206. Check discovery and rotation on a phone.

Roll back an app release through the Cloudflare Pages production deployment history. If the custom domain itself needs to be retired, restore only the `tv` record before detaching the domain from Pages.
