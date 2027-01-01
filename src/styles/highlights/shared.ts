import type { Tile } from '../../model';
import type { CollageStyle } from '../types';

export function box(x: number, y: number, w: number, h: number, angle = 0): Tile {
  return { x, y, w, h, angle };
}

// Pack a supporting region in balanced rows. Cap extreme aspect ratios for short sets.
export function group(n: number, ratio: number, region: Tile, aspect = 1) {
  if (!n) return [];
  const { x, y, w, h } = region;
  const rows = Math.min(n, Math.max(1, Math.round(Math.sqrt((n * h * aspect) / (w * ratio)))));
  const rowH = Math.min(h / rows, (((w * ratio) / Math.ceil(n / rows)) * 1.6) / aspect);
  const tiles: Tile[] = [];
  for (let r = 0; r < rows; r++) {
    const cols = Math.ceil((n - tiles.length) / (rows - r));
    const cellW = Math.min(w / cols, (rowH * 1.65 * aspect) / ratio);
    for (let col = 0; col < cols; col++) {
      tiles.push(
        box(x + w / 2 + (col - cols / 2) * cellW, y + h / 2 + (r - rows / 2) * rowH, cellW, rowH),
      );
    }
  }
  return tiles;
}

// Compose the feature first and draw the remaining frames in front of it.
// Derive the picker's miniature from the same layout as the canvas.
export function highlight(
  style: Omit<CollageStyle, 'thumbnail' | 'layout' | 'canRemix'>,
  compose: (supporting: number, ratio: number) => Tile[],
  background: string,
  image: string,
  count = 5,
  margin = 0.036,
): CollageStyle {
  function arrange(n: number, ratio: number, spacing: number) {
    if (!n) return [];
    const scale = 1 - 2 * margin;
    const tiles = n === 1 ? [box(0, 0, 1, 1)] : compose(n - 1, ratio);
    return tiles.map(({ x, y, w, h, angle }) => {
      const gap = Math.min(spacing / 1000, Math.min(w * ratio, h) * 0.28);
      return box(
        margin + scale * (x + gap / ratio / 2),
        margin + scale * (y + gap / 2),
        scale * (w - gap / ratio),
        scale * (h - gap),
        angle,
      );
    });
  }
  return {
    ...style,
    canRemix: false,
    thumbnail: {
      background,
      frame: '#fffdf4',
      image,
      border: 0.7,
      bottom: 0.7,
      tiles: arrange(count, 4 / 3, 22),
    },
    layout: (n, { ratio, spacing }) => arrange(n, ratio, spacing),
  };
}
