import type { Tile } from '../model';
import type { CollageStyle, FrameShape } from './types';
import { metrics } from './shared';

// Trace the same curve for the paper, the photo mask, and the fine inset line.
export function shapedFrame(shape: FrameShape, ink: string, border = 0.04, stitched = false) {
  return {
    shape,
    frame: (w, h) => metrics(w, h, border),
    drawFrame(ctx, { width, height }) {
      ctx.fillStyle = '#fffdf5';
      ctx.fill(new Path2D(shape.path(width, height)));
    },
    drawDecorations(ctx, { width, height, metrics }) {
      const inset = metrics.border;
      ctx.strokeStyle = ink;
      ctx.lineWidth = inset * 0.22;
      if (stitched) {
        ctx.lineCap = 'round';
        ctx.setLineDash([inset * 0.45, inset * 0.45]);
      }
      ctx.stroke(new Path2D(shape.path(width - inset, height - inset)));
    },
  } satisfies Pick<CollageStyle, 'shape' | 'frame' | 'drawFrame' | 'drawDecorations'>;
}

export const arches: CollageStyle = {
  name: 'Arches',
  note: 'Tall windows with a fine gold trim.',
  canRemix: false,
  decorationLabel: 'Gold trim',
  thumbnail: {
    frame: '#fffdf5',
    image: '#be9471',
    border: 1,
    bottom: 1,
    tiles: [
      { x: 0.03, y: 0.24, w: 0.29, h: 0.68, angle: 0 },
      { x: 0.355, y: 0.07, w: 0.29, h: 0.85, angle: 0 },
      { x: 0.68, y: 0.24, w: 0.29, h: 0.68, angle: 0 },
    ],
  },
  ...shapedFrame(
    {
      path(w, h) {
        const x = w / 2,
          y = h / 2;
        return `M${-x} ${y} V0 A${x} ${y} 0 0 1 ${x} 0 V${y} Z`;
      },
    },
    '#b88646',
  ),
  layout(count, { ratio, spacing }) {
    if (!count) return [];
    const rows = Math.max(1, Math.round(Math.sqrt((count * 0.72) / ratio)));
    const gap = spacing / 1000;
    const rowH = 0.9 / rows;
    const tiles: Tile[] = [];
    for (let row = 0; row < rows; row++) {
      const columns = Math.ceil((count - tiles.length) / (rows - row));
      const cellW = Math.min(0.9 / columns, (rowH * 0.92) / ratio);
      const height = Math.min(rowH, cellW * ratio * 2.25);
      for (let col = 0; col < columns; col++) {
        const side = Math.abs((col + 0.5) / columns - 0.5);
        const trim = columns > 2 ? height * side * 0.54 : 0;
        tiles.push({
          x: 0.5 + (col - columns / 2) * cellW + gap / 2,
          y: 0.05 + row * rowH + (rowH - height + gap) / 2 + trim,
          w: cellW - gap,
          h: height - trim - gap,
          angle: 0,
        });
      }
    }
    return tiles;
  },
};

export const ellipse: FrameShape = {
  path(w, h) {
    const x = w / 2,
      y = h / 2;
    return `M${-x} 0 A${x} ${y} 0 1 1 ${x} 0 A${x} ${y} 0 1 1 ${-x} 0 Z`;
  },
};

export const bubbles: CollageStyle = {
  name: 'Bubbles',
  note: 'Round portraits in staggered rows.',
  canRemix: false,
  decorationLabel: 'Sage rings',
  thumbnail: {
    frame: '#fffdf5',
    image: '#80a49d',
    border: 1,
    bottom: 1,
    tiles: [
      { x: 0.11, y: 0.02, w: 0.38, h: 0.507, angle: 0 },
      { x: 0.51, y: 0.02, w: 0.38, h: 0.507, angle: 0 },
      { x: 0.31, y: 0.47, w: 0.38, h: 0.507, angle: 0 },
    ],
  },
  ...shapedFrame(ellipse, '#789789'),
  layout(count, { ratio, spacing }) {
    if (!count) return [];
    // Measure in canvas heights so every circle stays round in all three formats.
    const rows = Math.max(1, Math.round(Math.sqrt(count / ratio)));
    const lengths = Array.from(
      { length: rows },
      (_, row) => Math.floor(count / rows) + Number(row < count % rows),
    );
    // A shorter row can use larger circles, up to the available page height.
    const pitches = lengths.map((length) => Math.min(ratio / length, 1.5 / rows));
    const total = pitches.reduce((sum, pitch) => sum + pitch, 0);
    const scale = 0.94 / Math.max(1, total);
    let y = (1 - total * scale) / 2;
    const tiles: Tile[] = [];
    lengths.forEach((length, row) => {
      const pitch = pitches[row] * scale;
      const diameter = pitch - spacing / 1000;
      for (let col = 0; col < length; col++) {
        tiles.push({
          x: 0.5 + ((col - (length - 1) / 2) * pitch - diameter / 2) / ratio,
          y: y + (pitch - diameter) / 2,
          w: diameter / ratio,
          h: diameter,
          angle: 0,
        });
      }
      y += pitch;
    });
    return tiles;
  },
};
