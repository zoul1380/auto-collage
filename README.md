# Gather — Auto Collage

A private, browser-based scrapbook studio built with React, strict TypeScript, Vite, Canvas 2D, and Web Workers. Photos are processed on the device. There are no accounts, image upload endpoints, analytics, remote fonts, or cloud conversion services.

## Run locally

Use Node.js 22.12 or newer (Node 22 or 24 LTS recommended).

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. The install hook prepares the self-hosted HEIC decoder; no CDN is needed at runtime.

## Features

- Select or drag in JPEG, PNG, WebP, and HEIC/HEIF photos.
- Automatic scrapbook layouts account for image proportions. Remix changes the seeded arrangement.
- Browse 48 collage styles in four collections.
  - **Originals** includes Scrapbook, Instant, Grid, Magazine, Filmstrip, Mosaic, Arches, Bubbles, Stamps, Spotlight, Masonry, and Photo Line.
  - **New styles** includes Honeycomb, Hearts, Orbit, Bento, Slant, Waves, Petals, Diamonds, Gallery, Journal, Tickets, and Quilt.
  - **Themes** includes Birthday, Garden, Seaside, Sakura, Autumn, Snowfall, Midnight, Art Deco, Neon, Air Mail, Comic, and Vinyl.
  - **Highlights** includes Cover, Folio, Cinema, Corner, Arcade, Halo, Bloom, Dunes, Slice, Keepsake, Horizon, and Inset. The first photo starts in the largest frame. Star any thumbnail to feature it across all 12 layouts without reordering the tray.
- Choose one of six paper colors or open the rainbow swatch for a custom color. Drag in the picker or enter a three- or six-digit hex code. Apply saves the preview as one undo step. Cancel or Escape restores the previous color.
- Change canvas shape, spacing, and style-specific decorations.
- Select a thumbnail to adjust fit/fill and horizontal or vertical crop focus.
- Drag thumbnails to reorder, or use the grip on touch screens. Keyboard-accessible arrow buttons remain available.
- Reordering uses a floating photo preview, animated insertion space, continuous edge scrolling, and a short drop animation. Small pointer movements stay clicks; Escape cancels. Reduced-motion preferences are respected.
- Drag a photo on the canvas to move it inside its frame. Movement stops at the image edges; fitted images move within their available whitespace. Focus a frame and use arrow keys for precise movement (Shift moves faster); Escape cancels a drag.
- Remove photos and undo/redo edits. Each completed drag is a single undo step.
- Select a photo and use its Zoom slider or +/− controls to enlarge it from 100% to 400%. Drag to reposition the enlarged image; zoom is saved per photo and included in exports. Reset framing restores 100%.
- Export PNG or JPEG at a 2048 or 4096 px long edge, without watermarks.
- Responsive desktop/mobile layouts, visible keyboard focus, progress announcements, and reduced-motion handling.

## Quality checks

```sh
npm run lint
npm run format:check
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

To test the built application with production security headers in PowerShell:

```powershell
$env:TEST_PRODUCTION='1'
npm run test:e2e
```

The browser suite covers import, rejection of invalid files, HEIC conversion, editing, undo, downloads, PNG dimensions, accessibility, mobile overflow, and external-request checks. It runs in Chromium, Firefox, WebKit, and mobile-sized Chromium. CI runs the suite against the production build.

## Architecture

Each collage style lives in its own module under `src/styles/`. The registry drives the picker, style types, frame hit areas, and shared renderer. To add a future style, create a module implementing `CollageStyle` and register it; no editor switch statement or style-specific CSS is needed. See [the style authoring guide](src/styles/README.md).

| Module                                  | Responsibility                                                           |
| --------------------------------------- | ------------------------------------------------------------------------ |
| `src/App.tsx`                           | Editor UI and session coordination                                       |
| `src/collage.ts`                        | Pure seeded layout/crop geometry and shared canvas renderer              |
| `src/history.ts`                        | Bounded, immutable undo/redo scenes                                      |
| `src/PhotoTray.tsx`                     | Photo reordering, touch grips, and keyboard alternatives                 |
| `src/CropOverlay.tsx`                   | Rotated frame hit areas and live framing gestures                        |
| `src/import.ts`                         | Signature validation, native decoding, cancellation, image URL lifecycle |
| `src/heic.worker.ts`                    | Lazy local HEIC compatibility conversion                                 |
| `src/export.ts`, `src/export.worker.ts` | Background export with HTML canvas fallback                              |
| `src/limits.ts`                         | Centralized image/session limits                                         |
| `src/styles.css`                        | Shared visual tokens and responsive styling                              |

The HEIC decoder is an unmodified, replaceable module served under `public/vendor/heic-to`. It is generated from the pinned npm dependency by `scripts/vendor-heic.mjs`, and is loaded only when native HEIC decoding fails. The selected decoder uses libheif compiled to JavaScript; the app does not require WebAssembly. Its separate distribution, source files, and notices are copied into production builds.

Preview and export use the same scene and drawing code. Exports use OffscreenCanvas in a worker when available; WebKit environments without it use HTML canvas. HEIC decoding stays in a worker in both cases, with decoded pixels transferred for compatible encoding.

## Resource limits and known boundaries

- Up to 30 imported photos per session, 20 MB per file, 60 megapixels per image, and 160 megapixels retained across the session. The total pixel budget can be reached before 30 large camera photos.
- Removed photos stay available for undo until the session is cleared. **New collage** releases the session by reloading the page. Photos and edits are not saved across reloads.
- A single photo is allowed. There is no AI subject recognition, manual free-positioning, editable text, arbitrary sticker library, project saving, or cloud sharing.
- HEIC imports use the decoder's first top-level still image. Multi-image/Live Photo video and HDR preservation are not supported. Output is a standard browser-rendered image; source EXIF metadata is not deliberately copied.
- Large files need decoded memory before dimensions can be checked; browser or device limits can still cause decode/export failures. Try smaller photos or 2048 px output if needed.
- Automated HEIC verification uses the upstream libheif sample. A broader matrix of real iPhone generations, HDR/color profiles, and physical mobile devices remains to be validated.

## Performance smoke measurement

Run the development server, then `node scripts/benchmark.mjs` to reproduce a synthetic 20-image import and 4096 px export measurement.

Recorded October 18, 2026: Chromium 156.0.8078.4 on an AMD Ryzen 7 9800X3D, 62 GB reported RAM. Twenty synthetic JPEGs at 2048 × 1536 imported in approximately 930 ms; 4096 px export took approximately 299 ms. These simple synthetic images do not establish camera-photo performance or real-mobile timings.

## Production build and hosting

```sh
npm run build
npm run preview
```

Deploy the complete `dist/` directory to a static host. Keep its vendor and notice files. `public/_headers` supplies security headers for hosts supporting that format; configure equivalent headers on other hosts. For hosting under a subdirectory, set Vite's `base` and rebuild. Serve over HTTPS in production.

No public deployment has been performed. Review [PLAN.MD](PLAN.MD) for the original scope and implementation record. Third-party attribution is in `public/THIRD_PARTY_NOTICES.txt` and generated vendor license files.

## Local code search

With SpannerCG installed, run `spannercg index .` from the project root to build the local SQLite index. Run `spannercg sync .` after code changes. The index lives in `.spannercg/` and stays on your machine.
