# Myhill TV publishing notes

**Local only.** Simon’s approval is required before any public preview, repository push, media release, deployment or DNS change. Treat a hosting preview as public.

## A new six-shot episode

1. Have Simon clear each image specifically for the open web. PixelCam sign-in publication, favorites and sharing do not grant that clearance. Never connect the set to PixelCam. Keep originals, notes and approvals outside the project, including outside the Git directory.
2. Place only six cleared JPEG copies in a separate folder as 1.jpg through 6.jpg in story order. Look closely for faces, reflections, tags, plates, visible addresses and recognizable routes. Replace revealing shots. Do not copy original filenames, dates, telemetry, coordinates, notes or internal IDs into the episode.
3. Run the command below from the project folder. Replace the example folder and slug. Use a neutral, unique slug. The tool creates a new review directory next to the copies and prints a manifest entry. It honors orientation, fits within 1280 × 960 and exports metadata-free WebP. A pre-existing review folder stops the command.

```sh
node scripts/prepare.mjs same-tree /absolute/path/to/cleared-copies
```

4. Inspect all six final images. Only after approval, copy the six WebPs from the review folder to `public/frames/`. Add the printed object to the array in `src/episodes.json`. Fill in the public title and a plain description of every frame. An optional `caption` can be up to 42 characters. Keep `kind` set to `photo`. Build validation rejects unexpected fields and file paths, duplicate slugs, missing images, unsupported metadata and unexpected files in public.
5. Run `npm run build`, inspect `dist`, then review a minute on 08 in `npm run preview`. Check every image with Hold and Next, including phone crops and Guide descriptions. Verify in Network that no journal, storage origin or original is requested. The empty list runs the illustrated pilot. With entries, the minute chooses an episode in manifest order.
6. For withdrawal remove the entry and its six derivatives. Rebuild, arrange an approved replacement deployment, purge affected caches and check earlier previews and build URLs. Public copies may have been saved elsewhere.

## Release plan for approval

- Recheck current DNS, certificate constraints, Cloudflare settings and the intended project owner before release. Record the previous state of just the tv record. Preserve the apex, nameservers, mail, simon and pixelcam.
- After approval create a dedicated Cloudflare Pages project using the reviewed source. Use Node 24, npm run build, output dist and the root functions directory. Verify the include rule for /api/weather. Review preview access before connecting Git or uploading. Never use a development server as public hosting.
- Test the approved hosting URL for HTTPS, all direct links, private-window discovery, weather recovery, autoplay restrictions, and touch on a real phone. Confirm the local browser inventory matches the reviewed build.
- Add tv.myhill.net to that Pages project’s custom domains first. With separate DNS approval, create only the tv CNAME at Porkbun using the precise hostname assigned by Pages. Stop if an existing record conflicts.
- Check HTTPS, weather, sibling hosts and mail DNS again. Roll back a release to the prior reviewed build. For first-launch rollback restore the saved tv record state before detaching the custom domain.
