import type { Tile } from '../model';
import type { CollageStyle } from './types';
import { flatFrame, metrics, random } from './shared';

export const masonry: CollageStyle = {
  name: 'Masonry',
  note: 'Staggered columns follow each photo’s proportions.',
  canRemix: true,
  decorationLabel: 'Soft shadows',
  thumbnail: {
    frame: '#95a6b0',
    image: '#95a6b0',
    border: 0,
    bottom: 0,
    tiles: [
      { x: 0.04, y: 0.05, w: 0.28, h: 0.56, angle: 0 },
      { x: 0.04, y: 0.66, w: 0.28, h: 0.29, angle: 0 },
      { x: 0.36, y: 0.05, w: 0.28, h: 0.28, angle: 0 },
      { x: 0.36, y: 0.38, w: 0.28, h: 0.57, angle: 0 },
      { x: 0.68, y: 0.05, w: 0.28, h: 0.48, angle: 0 },
      { x: 0.68, y: 0.58, w: 0.28, h: 0.37, angle: 0 },
    ],
  },
  layout(count, { ratio, spacing, seed }, aspects) {
    if (!count) return [];
    const rng = random(seed);
    const heights = Array.from(
      { length: count },
      (_, i) => Math.max(0.62, Math.min(1.7, 1 / (aspects[i] ?? 1))) * (0.8 + rng() * 0.4),
    );
    const total = heights.reduce((sum, h) => sum + h, 0);
    const columns = Math.min(count, Math.round(Math.sqrt(total * ratio)));
    const width = 0.94 / columns;
    const tiles: Tile[] = [];
    let remaining = total;
    for (let col = 0; col < columns; col++) {
      // Break near the target height while leaving at least one photo per later column.
      const target = remaining / (columns - col);
      let end = tiles.length;
      let sum = heights[end++];
      while (
        end < count - (columns - col - 1) &&
        (col === columns - 1 || sum + heights[end] / 2 < target)
      ) {
        sum += heights[end++];
      }
      remaining -= sum;
      let y = 0.03;
      while (tiles.length < end) {
        const height = (0.94 * heights[tiles.length]) / sum;
        const gap = Math.min(spacing / 1000, height * 0.35);
        tiles.push({
          x: 0.03 + col * width + gap / 2,
          y: y + gap / 2,
          w: width - gap,
          h: height - gap,
          angle: 0,
        });
        y += height;
      }
    }
    return tiles;
  },
  frame: (w, h) => metrics(w, h),
  drawFrame(ctx, frame) {
    if (frame.settings.decorations) {
      ctx.shadowColor = '#1f261d50';
      ctx.shadowBlur = frame.edge * 0.009;
      ctx.shadowOffsetY = frame.edge * 0.004;
    }
    flatFrame(ctx, frame);
  },
};
