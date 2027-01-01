import type { Tile } from '../model';
import type { CollageStyle } from './types';
import { flatFrame, metrics, random } from './shared';
export const mosaic: CollageStyle = {
  canRemix: true,
  name: 'Mosaic',
  note: 'A playful patchwork, made to fit together.',
  decorationLabel: 'Fine tile outlines',
  thumbnail: {
    frame: '#fffdf3',
    image: '#a6b69a',
    border: 0,
    bottom: 0,
    tiles: [
      { x: 0.04, y: 0.05, w: 0.54, h: 0.9, angle: 0 },
      { x: 0.64, y: 0.05, w: 0.32, h: 0.37, angle: 0 },
      { x: 0.64, y: 0.48, w: 0.32, h: 0.47, angle: 0 },
    ],
  },
  layout(count, settings) {
    const tiles: Tile[] = [],
      rng = random(settings.seed),
      gap = settings.spacing / 1000;
    function divide(n: number, x: number, y: number, w: number, h: number) {
      if (n === 1) {
        const inset = Math.min(gap / 2, Math.min(w, h) * 0.15);
        tiles.push({ x: x + inset, y: y + inset, w: w - inset * 2, h: h - inset * 2, angle: 0 });
        return;
      }
      const first = Math.ceil(n / 2),
        split = Math.max(0.3, Math.min(0.7, first / n + (rng() - 0.5) * 0.12));
      if (w * settings.ratio > h) {
        divide(first, x, y, w * split, h);
        divide(n - first, x + w * split, y, w * (1 - split), h);
      } else {
        divide(first, x, y, w, h * split);
        divide(n - first, x, y + h * split, w, h * (1 - split));
      }
    }
    if (count) divide(count, 0.035, 0.035, 0.93, 0.93);
    return tiles;
  },
  frame: (w, h) => metrics(w, h),
  drawFrame: flatFrame,
  drawDecorations(ctx, frame) {
    ctx.strokeStyle = '#fffdf5aa';
    ctx.lineWidth = frame.edge * 0.0015;
    ctx.strokeRect(-frame.width / 2, -frame.height / 2, frame.width, frame.height);
  },
};
