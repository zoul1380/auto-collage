import type { Tile } from '../model';
import { shapedFrame } from './curved';
import type { CollageStyle } from './types';

export const bento: CollageStyle = {
  name: 'Bento',
  note: 'Rounded blocks with a mix of large and small photos.',
  canRemix: true,
  decorationLabel: 'Fine outlines',
  thumbnail: {
    frame: '#fffdf5',
    image: '#8c9f73',
    border: 0.6,
    bottom: 0.6,
    tiles: [
      { x: 0.02, y: 0.03, w: 0.6, h: 0.58, angle: 0 },
      { x: 0.64, y: 0.03, w: 0.34, h: 0.28, angle: 0 },
      { x: 0.64, y: 0.33, w: 0.34, h: 0.28, angle: 0 },
      { x: 0.02, y: 0.64, w: 0.37, h: 0.33, angle: 0 },
      { x: 0.41, y: 0.64, w: 0.57, h: 0.33, angle: 0 },
    ],
  },
  layout(count, { ratio, seed, spacing }) {
    if (!count) return [];
    const rows = Math.max(1, Math.round(Math.sqrt(count / ratio) * 0.75));
    const groups = Array.from({ length: rows }, (_, row) => {
      const length = Math.floor(count / rows) + Number(row < count % rows);
      const split = length >= 3 && row % 2 === 0;
      return { length, split, weight: split ? 1.55 : 1 };
    });
    const unit = 0.94 / groups.reduce((sum, group) => sum + group.weight, 0);
    const tiles: Tile[] = [];
    let y = 0.03;
    groups.forEach(({ length, split, weight }, row) => {
      const height = weight * unit;
      const columns = length - Number(split);
      const wide = 1.45 + (seed % 3) * 0.2;
      const width = 0.94 / (columns - 1 + wide);
      const reverse = (row + seed) % 2 === 0;
      let x = 0.03;
      for (let col = 0; col < columns; col++) {
        const w = col === 0 ? width * wide : width;
        const stack = split && col === columns - 1 ? 2 : 1;
        const h = height / stack;
        const gap = Math.min(spacing / 1000, Math.min(w, h) * 0.32);
        for (let i = 0; i < stack; i++) {
          tiles.push({
            x: (reverse ? 1 - x - w : x) + gap / 2,
            y: y + i * h + gap / 2,
            w: w - gap,
            h: h - gap,
            angle: 0,
          });
        }
        x += w;
      }
      y += height;
    });
    return tiles;
  },
  ...shapedFrame(
    {
      path(w, h) {
        const x = w / 2,
          y = h / 2,
          a = w * 0.385,
          b = h * 0.385;
        return `M${-a} ${-y} H${a} Q${x} ${-y} ${x} ${-b}
        V${b} Q${x} ${y} ${a} ${y} H${-a} Q${-x} ${y} ${-x} ${b}
        V${-b} Q${-x} ${-y} ${-a} ${-y} Z`;
      },
    },
    '#718366',
    0.02,
  ),
};
