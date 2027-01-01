import type { Tile } from '../model';
import { shapedFrame } from './curved';
import type { CollageStyle } from './types';

// Consecutive bounding boxes overlap where the cut edges interlock.
function bands(direction: 'across' | 'down', pitch: number): CollageStyle['layout'] {
  return (count, { ratio, spacing }) => {
    if (!count) return [];
    const across = direction === 'across';
    const groups = Math.max(1, Math.round(Math.sqrt(count * (across ? 1 / ratio : ratio) * 0.46)));
    const gap = spacing / 1000;
    const tiles: Tile[] = [];
    for (let group = 0; group < groups; group++) {
      const length = Math.ceil((count - tiles.length) / (groups - group));
      const step = 0.94 / (1 + (length - 1) * pitch);
      const size = step - Math.min(gap / pitch, step * 0.32);
      const crossSize = 0.94 / groups - gap;
      for (let pos = 0; pos < length; pos++) {
        const along = 0.03 + pos * step * pitch + (step - size) / 2;
        const cross = 0.03 + (group * 0.94) / groups + gap / 2;
        tiles.push(
          across
            ? { x: along, y: cross, w: size, h: crossSize, angle: 0 }
            : { x: cross, y: along, w: crossSize, h: size, angle: 0 },
        );
      }
    }
    return tiles;
  };
}

export const slant: CollageStyle = {
  name: 'Slant',
  note: 'Sharp diagonal panels for a sense of motion.',
  canRemix: false,
  decorationLabel: 'Graphite keylines',
  thumbnail: {
    frame: '#fffdf5',
    image: '#627b8e',
    border: 0.7,
    bottom: 0.7,
    tiles: [
      { x: 0, y: 0.05, w: 0.39, h: 0.9, angle: 0 },
      { x: 0.305, y: 0.05, w: 0.39, h: 0.9, angle: 0 },
      { x: 0.61, y: 0.05, w: 0.39, h: 0.9, angle: 0 },
    ],
  },
  layout: bands('across', 0.76),
  ...shapedFrame(
    {
      path(w, h) {
        const x = w / 2,
          y = h / 2,
          end = w * 0.26;
        return `M${-end} ${-y} H${x} L${end} ${y} H${-x} Z`;
      },
    },
    '#374954',
    0.026,
  ),
};

export const waves: CollageStyle = {
  name: 'Waves',
  note: 'Wide photos separated by rolling curves.',
  canRemix: false,
  decorationLabel: 'Sea-glass outlines',
  thumbnail: {
    frame: '#fffdf5',
    image: '#699eaa',
    border: 0.5,
    bottom: 0.5,
    tiles: [
      { x: 0.04, y: 0, w: 0.92, h: 0.38, angle: 0 },
      { x: 0.04, y: 0.31, w: 0.92, h: 0.38, angle: 0 },
      { x: 0.04, y: 0.62, w: 0.92, h: 0.38, angle: 0 },
    ],
  },
  layout: bands('down', 0.78),
  ...shapedFrame(
    {
      path(w, h) {
        const x = w / 2,
          y = h * 0.39;
        return `M${-x} ${-y} C${-w * 0.14} ${-y * 1.96} ${w * 0.14} ${-y * 0.04} ${x} ${-y}
        V${y} C${w * 0.14} ${y * 1.96} ${-w * 0.14} ${y * 0.04} ${-x} ${y} Z`;
      },
    },
    '#548c95',
    0.03,
  ),
};
