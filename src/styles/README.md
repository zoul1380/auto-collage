# Adding a collage style

Each style is a self-contained module implementing `CollageStyle` from `types.ts`.

1. Create a module such as `watercolor.ts` exporting a `CollageStyle` object.
2. Import it in `registry.ts` and add one named entry to the appropriate collection.
3. Run unit and browser checks. The picker, style IDs, frame hit areas, and export renderer use the registry automatically.

No editor switch statement, CSS selector, or manually maintained style-name union is required.

## Module contract

- `name`, `note`: the picker label and description.
- `canRemix`: enable the Remix control for styles whose layout changes with the seed.
- `thumbnail`: declarative miniature frames in normalized coordinates. The shared picker renders the SVG.
- `shape`: optional path centered at the origin. Scale coordinates proportionally with width and height so thumbnail, canvas, and pointer hit areas match.
- `decorationLabel`: text for an optional decoration toggle; `null` disables it.
- `layout(count, settings, aspects)`: return one normalized tile per photo, in photo order. Coordinates are relative to the canvas. Rotation is in radians.
- `frame(width, height)`: return pixel border/bottom insets and inner photo dimensions. The same measurements drive rendering and drag hit areas.
- `drawBackground(ctx, scene)`: optional canvas-level artwork. The shared renderer first fills the user-selected paper color.
- `drawFrame(ctx, frame)`: draw a frame using local coordinates centered at `(0, 0)`.
- `drawDecorations(ctx, frame)`: optional artwork after the photo; called only when the decoration toggle is enabled.

The shared renderer saves/restores drawing state around every hook. Modules must support both Canvas 2D and OffscreenCanvas contexts; avoid DOM access, React, network calls, and asynchronous drawing. Seed layout variations with `random(settings.seed)` from `shared.ts`.

Cropping, zoom, panning, pointer controls, image clipping, undo history, and file export stay shared. Style modules should not reimplement them.

## Validation

Every registered style is automatically included in layout bounds tests. Keep all rotated frames within the canvas, return positive inner dimensions, support 0–30 photos, and avoid hiding photos behind decorations. Add browser coverage for any distinctive rendering or interaction behavior. Check square, portrait, and landscape exports, including dark paper colors.
