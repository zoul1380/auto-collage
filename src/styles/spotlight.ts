import type { Tile } from '../model';
import type { CollageStyle } from './types';
import { flatFrame, metrics } from './shared';

export const spotlight: CollageStyle = {
  name: 'Spotlight',
  note: 'Your first photo takes center stage.',
  canRemix: false,
  decorationLabel: 'Photo corners',
  thumbnail: {
    frame: '#fffdf5',
    image: '#8b9c7c',
    border: 1,
    bottom: 1,
    tiles: [
      { x: 0.26, y: 0.06, w: 0.48, h: 0.88, angle: 0 },
      { x: 0, y: 0.06, w: 0.24, h: 0.42, angle: 0 },
      { x: 0, y: 0.52, w: 0.24, h: 0.42, angle: 0 },
      { x: 0.76, y: 0.06, w: 0.24, h: 0.42, angle: 0 },
      { x: 0.76, y: 0.52, w: 0.24, h: 0.42, angle: 0 },
    ],
  },
  layout(count, { spacing, ratio }) {
    if (!count) return [];
    const tiles: Tile[] = [];
    const inset = spacing / 2000;
    // Compose across the long edge, then transpose for portrait paper.
    function place(x: number, y: number, w: number, h: number) {
      if (ratio < 1) {
        [x, y] = [y, x];
        [w, h] = [h, w];
      }
      tiles.push({
        x: 0.04 + x * 0.92 + inset,
        y: 0.04 + y * 0.92 + inset,
        w: w * 0.92 - 2 * inset,
        h: h * 0.92 - 2 * inset,
        angle: 0,
      });
    }
    if (count < 3) {
      place(0, 0, count === 1 ? 1 : 0.62, 1);
      if (count === 2) place(0.62, 0, 0.38, 1);
      return tiles;
    }

    // Larger sets wrap around all four edges of the feature photo.
    const rows = count >= 18 ? 2 : count >= 7 ? 1 : 0;
    const cols = rows === 2 ? Math.round((count - 5) / 4) : Math.round((count - 1) / 3);
    const sideCount = count - 1 - 2 * rows * cols;
    const sideW = count === 3 ? 0.28 : 0.25;
    const topH = rows === 2 ? 0.3 : rows * 0.25;
    const middleH = 1 - topH * 2;
    place(sideW, topH, 1 - sideW * 2, middleH);
    for (const side of [0, 1]) {
      const length = side ? Math.floor(sideCount / 2) : Math.ceil(sideCount / 2);
      for (let i = 0; i < length; i++) {
        place(side * (1 - sideW), topH + (i * middleH) / length, sideW, middleH / length);
      }
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          place(col / cols, side * (1 - topH) + (row * topH) / rows, 1 / cols, topH / rows);
        }
      }
    }
    return tiles;
  },
  frame: (w, h) => metrics(w, h, 0.035),
  drawFrame: flatFrame,
  drawDecorations(ctx, { index, width, height, metrics }) {
    if (index !== 0) return;
    ctx.fillStyle = '#384439';
    const size = metrics.border * 3;
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo((x * width) / 2, (y * height) / 2);
        ctx.lineTo(x * (width / 2 - size), (y * height) / 2);
        ctx.lineTo((x * width) / 2, y * (height / 2 - size));
        ctx.fill();
      }
    }
  },
};
