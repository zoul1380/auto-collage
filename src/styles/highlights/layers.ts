import { shapedFrame } from '../curved';
import { slant } from '../bands';
import { contrastInk, metrics, paperFrame, paperTexture, tape } from '../shared';
import { scaleArtwork } from '../themes/shared';
import { box, group, highlight } from './shared';

export const slice = highlight(
  {
    name: 'Slice',
    note: 'A diagonal feature with a stack of action shots.',
    decorationLabel: 'Speed lines',
    ...shapedFrame(slant.shape!, '#283854', 0.024),
    drawBackground(ctx, scene) {
      if (!scene.settings.decorations) return;
      scaleArtwork(ctx, scene);
      for (const x of [10, 13, 29, 34, 39, 41, 86, 91, 94, 110]) {
        ctx.strokeStyle = x % 2 ? '#ef7951' : '#e3ad54';
        ctx.lineWidth = x % 3 ? 0.6 : 2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - 18, 100);
        ctx.stroke();
      }
    },
  },
  (n, ratio) => [
    box(0.25, 0, 0.75, 1),
    ...group(n, ratio, box(0, 0, 0.29, 1)).map((tile) => ({
      ...tile,
      // Follow the diagonal of the main print, allowing for the side frames' own slant.
      x: tile.x + 0.15 * (1 - tile.y - tile.h / 2),
    })),
  ],
  '#27364a',
  '#ee9567',
  4,
  0.022,
);

export const keepsake = highlight(
  {
    name: 'Keepsake',
    note: 'A taped print with a cascade of snapshots.',
    decorationLabel: 'Washi tape',
    frame: (w, h) => metrics(w, h, 0.043, 2.3),
    drawFrame: paperFrame,
    drawBackground(ctx, scene) {
      paperTexture(ctx, scene);
      if (!scene.settings.decorations) return;
      scaleArtwork(ctx, scene);
      ctx.fillStyle = contrastInk(scene.settings.background, '#86734940', '#f6e3b750');
      for (let x = 0; x < 100; x += 2)
        for (let y = 0; y < 100; y += 2) ctx.fillRect(x, y, 0.22, 0.22);
    },
    drawDecorations: tape,
  },
  (n, ratio) => [
    box(0.025, 0.065, 0.75, 0.88, -0.058),
    ...group(n, ratio, box(0.63, 0.015, 0.35, 0.97)).map((tile, i) => ({
      ...tile,
      angle: i % 2 ? -0.075 : 0.085,
    })),
  ],
  '#dedec8',
  '#839575',
  4,
  0.04,
);

export const horizon = highlight(
  {
    name: 'Horizon',
    note: 'A full-page photo behind a floating strip of prints.',
    decorationLabel: 'Soft vignette',
    frame: (w, h) => metrics(w, h, 0.027),
    drawFrame: paperFrame,
    drawDecorations(ctx, { width, height, index }) {
      if (index) return;
      const fade = ctx.createLinearGradient(0, 0, 0, height / 2);
      fade.addColorStop(0, '#0c1d2a00');
      fade.addColorStop(1, '#0c1d2ab0');
      ctx.fillStyle = fade;
      ctx.fillRect(-width / 2, 0, width, height / 2);
    },
  },
  (n, ratio) => {
    const h = n < 7 ? 0.26 : n < 16 ? 0.32 : 0.39;
    return [box(0, 0, 1, 1), ...group(n, ratio, box(0.06, 0.93 - h, 0.88, h))];
  },
  '#eee9df',
  '#6588a3',
  5,
  0.012,
);

export const inset = highlight(
  {
    name: 'Inset',
    note: 'A large print with small pictures at the corners.',
    decorationLabel: 'Gilded edges',
    frame: (w, h) => metrics(w, h, 0.035),
    drawFrame: paperFrame,
    drawBackground: paperTexture,
    drawDecorations(ctx, { width, height, metrics }) {
      ctx.strokeStyle = '#bb904f';
      ctx.lineWidth = metrics.border * 0.22;
      const inset = metrics.border * 0.5;
      ctx.strokeRect(
        -width / 2 + inset,
        -height / 2 + inset,
        width - inset * 2,
        height - inset * 2,
      );
    },
  },
  (n, ratio) => {
    const tiles = [box(0.07, 0.07, 0.86, 0.86)];
    const size = n < 5 ? 0.26 : n < 13 ? 0.31 : 0.355;
    for (const [i, [x, y]] of [
      [1, 1],
      [0, 0],
      [1, 0],
      [0, 1],
    ].entries()) {
      const length = Math.ceil((n - i) / 4);
      tiles.push(...group(length, ratio, box(x * (1 - size), y * (1 - size), size, size)));
    }
    return tiles;
  },
  '#e8d7b4',
  '#a6834e',
  5,
  0.026,
);
