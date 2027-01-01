import type { Tile } from '../model';
import { shapedFrame } from './curved';
import type { CollageStyle } from './types';

// Alternate half-cell offsets. The pointed ends fit into the previous row's gaps.
function lattice(aspect: number, pitch: number): CollageStyle['layout'] {
  return (count, { ratio, spacing }) => {
    if (!count) return [];
    let bestSize = 0;
    let tiles: Tile[] = [];
    for (let rows = 1; rows <= count; rows++) {
      const base = Math.floor(count / rows);
      const extra = count % rows;
      // Alternate long and short rows, centering the long row in sets of three.
      const startOdd = extra <= Math.floor(rows / 2);
      const firstGroup = startOdd ? Math.floor(rows / 2) : Math.ceil(rows / 2);
      const lengths = Array.from({ length: rows }, (_, row) => {
        const order = Math.floor(row / 2) + ((row + Number(startOdd)) % 2) * firstGroup;
        return base + Number(order < extra);
      });
      const offsets = lengths.map((length, row) => ((row + length - base) % 2) / 2);
      const left = Math.min(...lengths.map((length, row) => offsets[row] - length / 2));
      const right = Math.max(...lengths.map((length, row) => offsets[row] + length / 2));
      const height = 1 + (rows - 1) * pitch;
      const size = Math.min(ratio / ((right - left) * aspect), 1 / height);
      if (size <= bestSize) continue;
      bestSize = size;
      const stepH = size * 0.94;
      const stepW = (stepH * aspect) / ratio;
      const scale = 1 - Math.min(0.3, spacing / (1000 * stepH));
      tiles = [];
      lengths.forEach((length, row) => {
        const start = offsets[row] - (length + left + right) / 2;
        for (let col = 0; col < length; col++) {
          tiles.push({
            x: 0.5 + (start + col + (1 - scale) / 2) * stepW,
            y: 0.5 + ((row - (rows - 1) / 2) * pitch - scale / 2) * stepH,
            w: stepW * scale,
            h: stepH * scale,
            angle: 0,
          });
        }
      });
    }
    return tiles;
  };
}

export const honeycomb: CollageStyle = {
  name: 'Honeycomb',
  note: 'Interlocking hexagons with honey-gold edges.',
  canRemix: false,
  decorationLabel: 'Honey-gold trim',
  thumbnail: {
    frame: '#fffdf5',
    image: '#cc9b51',
    border: 0.8,
    bottom: 0.8,
    tiles: [
      { x: 0.14, y: 0.02, w: 0.36, h: 0.55, angle: 0 },
      { x: 0.5, y: 0.02, w: 0.36, h: 0.55, angle: 0 },
      { x: 0.32, y: 0.43, w: 0.36, h: 0.55, angle: 0 },
    ],
  },
  layout: lattice(Math.sqrt(3) / 2, 0.75),
  ...shapedFrame(
    {
      path(w, h) {
        const x = w / 2,
          y = h / 4;
        return `M0 ${-2 * y} L${x} ${-y} V${y} L0 ${2 * y} L${-x} ${y} V${-y} Z`;
      },
    },
    '#c08730',
    0.032,
  ),
};

export const diamonds: CollageStyle = {
  name: 'Diamonds',
  note: 'A diagonal weave of diamond cutouts.',
  canRemix: false,
  decorationLabel: 'Jade trim',
  thumbnail: {
    frame: '#fffdf5',
    image: '#53867e',
    border: 0.7,
    bottom: 0.7,
    tiles: [
      { x: 0.12, y: 0, w: 0.38, h: 0.5, angle: 0 },
      { x: 0.5, y: 0, w: 0.38, h: 0.5, angle: 0 },
      { x: 0.31, y: 0.25, w: 0.38, h: 0.5, angle: 0 },
      { x: 0.12, y: 0.5, w: 0.38, h: 0.5, angle: 0 },
      { x: 0.5, y: 0.5, w: 0.38, h: 0.5, angle: 0 },
    ],
  },
  layout: lattice(1, 0.5),
  ...shapedFrame(
    {
      path: (w, h) => `M0 ${-h / 2} L${w / 2} 0 L0 ${h / 2} L${-w / 2} 0 Z`,
    },
    '#407c72',
    0.033,
  ),
};
