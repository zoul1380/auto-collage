# Auto Collage — Implementation Plan

Date: October 18, 2026
Status: Initial application implemented and locally verified. See the implementation record below for delivered scope and remaining validation limits.

## Implementation record — October 19, 2026

- Extracted all collage styles into independent modules under `src/styles/`, with a shared contract and registry that drives rendering, frame geometry, typed style IDs, SVG picker thumbnails, notes, and decoration controls.
- Added Magazine (lead photo and editorial heading), Filmstrip (dark frames, perforations, numbering), and Mosaic (seeded recursive tile composition). Original Scrapbook, Instant, and Grid now use the same module interface.
- Added a style authoring guide. New modules register in one place; crop, zoom, drag, undo, and export remain shared. All registered styles automatically participate in geometry tests, with new browser coverage for rendering, editing, accessibility, and exports.

## Implementation record — October 18, 2026

- Refined drag-and-drop with a floating photo preview updated through animation frames, animated thumbnail insertion, a 6 px activation threshold, time-based scrolling at visible tray edges, and a settling animation. Transient motion stays out of editor history and respects reduced-motion preferences.
- Added per-photo 100–400% zoom with live previews, +/- controls, bounded drag positioning at the current scale, a single undo step per slider drag, and consistent clipped rendering in previews and exported images. Reset framing restores the default zoom.
- Added thumbnail drag-and-drop ordering and touch grips with target highlighting. Canvas photos can be dragged within their frames; crop geometry handles rotation and clamps to valid image bounds. Pointer cancellation and Escape restore the prior scene, each gesture creates one undo step, and arrow controls remain available for keyboard use.
- Delivered Gather, a responsive local-only React/TypeScript/Vite app with scrapbook, instant-photo, and grid styles; seeded remix; proportion-aware scrapbook rows; paper colors; shape and spacing controls; tape decorations; per-photo focal points and fit/fill; accessible ordering; removal; bounded undo/redo; and PNG/JPEG downloads at 2048 or 4096 px.
- Imports JPEG, PNG, WebP, and HEIC/HEIF with signature validation, sequential processing, cancellation, partial-success errors, and centralized resource limits. Removed images are retained for session undo; starting a new collage releases the session.
- Uses a shared canvas renderer, background export with an HTML canvas fallback, and a lazy, self-hosted HEIC worker. The validated heic-to 1.6.6 decoder uses libheif compiled to JavaScript rather than the originally proposed WebAssembly. Decoder source files, replaceable distribution, and notices accompany the build.
- Domain modules remain flat under `src/` for this initial scope; the feature boundaries below are represented by separate import, layout, history, export, and worker modules rather than nested feature directories.
- Added linting, strict type checks, formatting, layout/crop/history unit tests, browser workflows, automated accessibility checks, dependency auditing, and CI. Browser workflows pass in Chromium, Firefox, WebKit, and mobile-sized Chromium, including the production build with security headers.
- Desktop and mobile screenshots were inspected for both empty and filled editors. A synthetic 20-image desktop smoke benchmark is recorded in README.md; physical mobile benchmarks and a broad matrix of real iPhone HEIC/HDR sources remain unverified.
- Scope choices: named paper palettes replace arbitrary background color entry; tape decorations have an on/off control. Scrapbook candidates use balanced rows scored against image proportions, with seeded variations, rather than an advanced freeform overlap optimizer. Free positioning, text, stickers, persistence, and cloud features remain deferred.
- Run `npm ci` and `npm run dev`; setup, verification, hosting, resource limits, and known boundaries are documented in README.md. No public deployment has been performed.

## 1. Goal

Create a responsive web app where a user selects multiple photos, immediately receives an attractive automatic collage, adjusts the result, and downloads a high-resolution image.

Success means a first-time user can select photos and download a usable collage without manually positioning every picture.

## 2. Confirmed requirements and proposed limits

Confirmed by the user:

- Photos remain on the device; no account, backend, or photo uploads to a server.
- Creative scrapbook layouts are the default: layered frames, gentle rotations, paper backgrounds, tape accents, and soft shadows. Simpler grids are alternatives.
- First release accepts JPEG, PNG, WebP, and iPhone HEIC photos. All decoding stays on the device.

Proposed limits to validate during implementation:
- Start with 2–30 photos, at most 20 MB per file, subject to decoded-pixel and device-memory safeguards. Validate these limits through testing.
- Export PNG and JPEG, with square, portrait, landscape, and original-layout aspect ratios. Default long edge: 2048 px; optional 4096 px where supported.

No product questions remain pending. Decoder selection and device limits are implementation decisions to validate against these requirements.

## 3. Modern technology choices

Use current stable, mutually compatible releases when scaffolding; record exact versions in the package manifest and lockfile. Avoid experimental APIs as required dependencies.

| Area | Proposed choice | Purpose |
| --- | --- | --- |
| Interface | React with strict TypeScript | Typed, maintainable editor UI |
| Development and build | Vite, supported Node.js LTS, npm lockfile | Fast development and reproducible production builds |
| Styling | CSS Modules and shared CSS design tokens | Responsive styling with limited dependencies |
| Image composition | Canvas 2D and native image decoding | Direct control over crop geometry and full-resolution output |
| HEIC compatibility | Lazy-loaded, self-hosted WebAssembly decoder behind a typed adapter | Local decoding when native support is unavailable |
| Background processing | Web Worker; feature-detected OffscreenCanvas | Keep expensive image work from blocking interactions |
| State | React reducer with typed actions | Predictable editor transitions and bounded undo history |
| Verification | Vitest, Testing Library, Playwright | Geometry tests, accessible interactions, and full workflow coverage |
| Code quality | ESLint, TypeScript checks, Prettier, CI | Enforce consistent standards on every change |

Use a main-thread canvas fallback with bounded work if worker rendering or OffscreenCanvas is unsupported. Validate browser capabilities at runtime. A backend framework is unnecessary for the proposed local-only workflow.

## 4. User experience and visual direction

A calm photo workspace: warm neutral surfaces, charcoal text, a restrained teal accent, clear typography, and ample space around the collage. The collage uses scrapbook styling with paper, varied frames, gentle rotations, and restrained tape accents. Draw decorations in code so they scale cleanly without remote assets.

Desktop: photo tray on the left, large preview in the center, compact controls on the right. Mobile: preview followed by collapsible photo and layout controls, with a reachable download action.

Primary flow:

1. Select or drop multiple photos; offer a standard file picker on all supported devices.
2. Validate files individually, show progress and actionable errors, and generate a collage as usable images finish decoding.
3. Start with an automatic scrapbook; choose layout and aspect ratio, then adjust spacing, paper background, frame style, and decoration intensity.
4. Shuffle, reorder, remove, or add photos. Adjust an individual photo's crop with an explicit fit/fill control and focal point.
5. Undo or redo editor changes within a bounded history.
6. Choose output size and format, then download the rendered collage.

Include empty, processing, partial-success, unsupported-file, export-failure, and memory-limit states. Announce progress accessibly. All controls need labels, visible focus, sufficient contrast, touch targets, and reduced-motion support. Reordering must have keyboard-accessible alternatives to dragging.

## 5. Automatic layout engine

- Keep layout calculations as pure TypeScript functions, independent of React and the renderer.
- Represent placements in normalized canvas coordinates, with explicit source crop rectangles, rotation, stacking order, frame styling, and decoration geometry.
- Generate scrapbook candidates from balanced anchor regions, varied frame sizes, bounded rotations, and controlled overlap. Reduce decoration density for large photo sets. Offer justified rows and grids as alternatives.
- Score candidates by crop loss, visible photo area, tile balance, minimum tile size, and coverage. Permit decorative overlap while keeping every photo recognizable and rotated frame bounds inside the canvas.
- Use deterministic seeds for shuffle so layouts can be reproduced and tested.
- Use the same scene description and crop calculations for preview and export to avoid visual mismatch.
- Treat manual crop changes as overrides, with a clear reset action.

The initial algorithm needs no external AI service. Optional on-device subject detection can be evaluated later if users need smarter focal-point selection; it must justify its model size, latency, privacy behavior, and licensing.

## 6. Image pipeline, privacy, and resilience

- Validate file count, size, supported type, decode success, dimensions, and total decoded-pixel budget. Do not trust extensions alone.
- Handle image orientation consistently and test rotated phone photos.
- HEIC: attempt native decoding, then use a lazy-loaded, self-hosted WebAssembly decoder in a worker. Evaluate a maintained libheif-based wrapper using real iPhone fixtures before selecting and pinning it; review bundled codec licenses and required notices. No server conversion service.
- Inspect HEIF container signatures; MIME types may be empty. Import the primary still image from multi-image containers. Test orientation and SDR color conversion; Live Photo video and HDR preservation are deferred.
- Bound HEIC decode concurrency and decoded memory, show conversion progress, and terminate workers for cancellation. Test decoder asset loading under the production Content Security Policy.
- Decode with bounded concurrency; generate smaller previews and retain original files for final export.
- Release object URLs, image bitmaps, worker resources, and removed-image references promptly.
- Cancel obsolete processing jobs; ignore stale results when users change photos or settings.
- Render exports at explicit pixel dimensions independent of screen resolution. Check actual encoder output and handle unsupported formats, null blobs, and allocation failures.
- Flatten transparency onto the selected background for JPEG. Test transparent PNG inputs.
- Avoid remote image URLs in the MVP, which simplifies canvas origin safety.
- Keep image bytes out of logs, analytics, and network requests. Do not persist photos by default or retain source metadata in exports intentionally; verify generated files.
- Display a practical lower-resolution recovery option when a requested export exceeds device limits.

## 7. Code architecture and best-practice rules

Suggested feature boundaries:

```text
src/
  app/                 App shell and global styles
  features/import/     File selection, validation, image lifecycle
  features/editor/     Editor state, controls, photo tray, undo/redo
  features/collage/    Layout types, candidate generation, scoring
  features/export/     Export options, renderer coordination, download
  workers/             Background rendering and typed message protocol
  shared/              Reused UI primitives and small utilities
```

- Enable strict TypeScript; avoid untyped escape hatches and unexplained non-null assertions.
- Define typed domain models and validate external inputs at boundaries.
- Keep geometry, rendering, and UI concerns separate without unnecessary abstraction.
- Use semantic HTML and accessible native controls where possible.
- Centralize design tokens, limits, and format definitions.
- Add dependencies only for a concrete need; check maintenance, license, and compatibility.
- Keep secrets out of client code, pin dependencies through the lockfile, and investigate relevant dependency advisories.
- Document non-obvious algorithm decisions, public module contracts, setup, and known limitations.
- Enforce formatting, linting, type checks, meaningful tests, and production build in CI.

## 8. Implementation milestones

### Phase 1 — Foundation and editor shell

Use the confirmed product choices, scaffold the app, establish tooling and CI, and build the responsive empty editor with accessible controls and design tokens.

Exit: development and production builds work; desktop and mobile shells have no overflow or keyboard traps.

### Phase 2 — Import and automatic collage

Implement validation, a HEIC compatibility spike with real iPhone fixtures, preview decoding, resource cleanup, automatic scrapbook layout generation, and the shared rendering model. Select the decoder after browser, memory, and license checks.

Exit: valid mixed-orientation images automatically produce a complete collage; invalid files have individual errors and do not discard valid photos.

### Phase 3 — Editing controls

Add layout switching, ratios, spacing, paper backgrounds, frame styles, decoration intensity, photo ordering, shuffle, cropping, and undo/redo.

Exit: edits remain consistent across preview and scene state, including removal and replacement of photos during processing.

### Phase 4 — Export and performance

Implement full-resolution rendering, worker capability detection, fallback behavior, download, cancellation, and memory recovery.

Exit: exported files have the requested dimensions and match the preview within expected rasterization differences.

### Phase 5 — Verification and delivery

Complete automated checks, manual browser and mobile checks, accessibility review, and representative performance measurements. Write README setup and deployment instructions. Prepare a static production build; choose a hosting provider when deployment is requested.

Exit: all acceptance criteria below pass or any remaining limitation is explicitly documented.

## 9. Verification and acceptance criteria

- Test layout invariants for 2, 3, 7, and 30 photos, extreme aspect ratios, and repeated shuffles: finite coordinates, positive tile sizes, safe rotated bounds, minimum visible photo area, and bounded intentional scrapbook overlap. Grid modes must have no unintended overlap.
- Test crop calculations, file validation, reducer transitions, and stale-job handling.
- Test the complete select → generate → adjust → export workflow in a real browser.
- Verify exported dimensions, file encoding, background/transparency, orientation, and preview parity.
- Check corrupt images, unsupported formats, oversized inputs, repeated imports, removals during decode, and export failures.
- Test actual iPhone HEIC files with rotation, wide color/HDR sources, multi-image containers, empty MIME types, and large dimensions. Cover native and WebAssembly paths, decoder-load failure, cancellation, and mixed-format batches.
- Visually verify scrapbook layers, frames, shadows, and tape at preview and export resolutions, including dense 30-photo layouts.
- Check keyboard-only operation, accessible labels and announcements, focus behavior, and automated accessibility findings plus manual review.
- Verify Chromium, Firefox, and WebKit, with a real mobile-device smoke test where available; record browser versions.
- Benchmark a representative set of 20 phone photos on recorded desktop and mobile hardware. Initial goals: visible progress immediately, a usable preview within 3 seconds on the desktop reference device, and responsive controls during processing. Adjust limits based on measured memory and latency.
- Apply the initial preview timing target to JPEG/PNG/WebP. Measure HEIC cold decoder loading and warm conversion separately; set its latency target after the compatibility spike.
- No image bytes leave the device in the local-only version; verify network behavior.
- CI passes lint, formatting, type checks, focused tests, end-to-end workflow, and production build.

## 10. Deferred features

Cloud accounts and project storage, share links, collaboration, editable text and arbitrary stickers, AI subject detection, batch export, Live Photo video, HDR export, and installable/offline PWA support remain outside the initial scope unless requested. Scrapbook styling and local HEIC import are included in the first release.

## 11. Primary technical references

- Browser-capable HEIF decoder and licensing: https://github.com/strukturag/libheif
- React stable releases: https://react.dev/versions
- Vite setup and runtime requirements: https://vite.dev/guide/
- Native bitmap decoding: https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap
- Offscreen rendering resource lifecycle: https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/transferToImageBitmap

Recheck current runtime requirements and browser support during implementation rather than assuming all devices support the same image APIs.
