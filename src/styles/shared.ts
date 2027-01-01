import type { StyleSettings, Tile } from '../model';
import type { DrawingContext, FrameContext, SceneContext, StyleThumbnail } from './types';
export function random(seed: number) {
  let value = seed | 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) | 0;
    return (value >>> 0) / 4294967296;
  };
}
export function metrics(w: number, h: number, fraction = 0, bottomMultiplier = 1) {
  const border = Math.min(w, h) * fraction,
    bottom = border * bottomMultiplier;
  return { border, bottom, width: w - border * 2, height: h - border - bottom };
}
export function gridLayout(
  count: number,
  settings: StyleSettings,
  _aspects: number[] = [],
  margin = 0.035,
  cellAspect = 1,
): Tile[] {
  // Uniform cells intentionally ignore source image proportions.
  void _aspects;
  if (!count) return [];
  const cols = Math.max(1, Math.ceil(Math.sqrt((count * settings.ratio) / cellAspect))),
    rows = Math.ceil(count / cols),
    gap = settings.spacing / 1000;
  const cellW = (1 - margin * 2) / cols,
    cellH = (1 - margin * 2) / rows;
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols),
      rowCount = Math.min(cols, count - row * cols);
    return {
      x: margin + ((cols - rowCount) * cellW) / 2 + (i % cols) * cellW + gap / 2,
      y: margin + row * cellH + gap / 2,
      w: Math.max(0.001, cellW - gap),
      h: Math.max(0.001, cellH - gap),
      angle: 0,
    };
  });
}
export function balancedRows(count: number, settings: StyleSettings, aspects: number[]): Tile[] {
  if (!count) return [];
  const rng = random(settings.seed),
    ratios = Array.from({ length: count }, (_, i) => Math.max(0.5, Math.min(2, aspects[i] ?? 1)));
  let bestRows: number[][] = [],
    bestScore = Infinity;
  for (let rows = 1; rows <= Math.min(count, 10); rows++) {
    let index = 0;
    const candidate = Array.from({ length: rows }, (_, row) =>
      Array.from(
        { length: Math.floor(count / rows) + (row < count % rows ? 1 : 0) },
        () => index++,
      ),
    );
    const naturalHeight = candidate.reduce(
      (sum, row) => sum + settings.ratio / row.reduce((n, i) => n + ratios[i], 0),
      0,
    );
    const score = Math.abs(Math.log(naturalHeight)) + rows * 0.015;
    if (score < bestScore) {
      bestScore = score;
      bestRows = candidate;
    }
  }
  const margin = 0.075,
    available = 1 - margin * 2,
    gap = settings.spacing / 1000;
  const heights = bestRows.map(
    (row) => (settings.ratio / row.reduce((n, i) => n + ratios[i], 0)) * (0.94 + rng() * 0.12),
  );
  const totalHeight = heights.reduce((a, b) => a + b, 0),
    tiles: Tile[] = [];
  let y = margin;
  bestRows.forEach((row, rowIndex) => {
    const h = (heights[rowIndex] / totalHeight) * available,
      widths = row.map((i) => ratios[i] * (0.92 + rng() * 0.16)),
      totalWidth = widths.reduce((a, b) => a + b, 0);
    let x = margin;
    row.forEach((_, column) => {
      const w = (widths[column] / totalWidth) * available;
      tiles.push({
        x: x + gap / 2,
        y: y + gap / 2,
        w: Math.max(0.001, w - gap),
        h: Math.max(0.001, h - gap),
        angle: (rng() - 0.5) * 0.14,
      });
      x += w;
    });
    y += h;
  });
  return tiles;
}
/** Keep enough paper for decorative margins, even at maximum spacing. */
export function printLayout(count: number, settings: StyleSettings, aspects: number[]) {
  const ratios = aspects.map((aspect) => Math.max(0.8, Math.min(1.25, aspect)));
  const tiles = balancedRows(count, { ...settings, spacing: 0 }, ratios);
  return tiles.map((tile) => {
    const gap = Math.min(settings.spacing / 1000, Math.min(tile.w, tile.h) * 0.28);
    return {
      ...tile,
      x: tile.x + gap / 2,
      y: tile.y + gap / 2,
      w: tile.w - gap,
      h: tile.h - gap,
    };
  });
}
export function paperTexture(ctx: DrawingContext, scene: SceneContext) {
  const rng = random(73);
  ctx.fillStyle = '#40342309';
  for (let i = 0; i < 5000; i++)
    ctx.fillRect(
      rng() * scene.width,
      rng() * scene.height,
      Math.max(1, scene.edge / 1500),
      Math.max(1, scene.edge / 1500),
    );
}
export function contrastInk(background: string, dark = '#27382f', light = '#fcf8ed') {
  const hex = background.replace('#', '');
  const brightness =
    0.2126 * parseInt(hex.slice(0, 2), 16) +
    0.7152 * parseInt(hex.slice(2, 4), 16) +
    0.0722 * parseInt(hex.slice(4, 6), 16);
  return brightness > 140 ? dark : light;
}
export function flatFrame(ctx: DrawingContext, frame: FrameContext, color = '#fffdf7') {
  ctx.fillStyle = color;
  ctx.fillRect(-frame.width / 2, -frame.height / 2, frame.width, frame.height);
}
export function paperFrame(ctx: DrawingContext, frame: FrameContext) {
  ctx.shadowColor = '#2b241b30';
  ctx.shadowBlur = frame.edge * 0.012;
  ctx.shadowOffsetY = frame.edge * 0.005;
  flatFrame(ctx, frame);
  ctx.shadowColor = 'transparent';
}
export function tape(ctx: DrawingContext, frame: FrameContext) {
  ctx.save();
  ctx.translate(0, -frame.height / 2);
  ctx.rotate(frame.index % 2 ? -0.12 : 0.12);
  ctx.fillStyle = frame.index % 2 ? '#bdc4a9b8' : '#d8b47eb8';
  ctx.fillRect(
    -frame.width * 0.18,
    -frame.metrics.border * 0.8,
    frame.width * 0.36,
    Math.max(frame.metrics.border * 2, frame.edge * 0.014),
  );
  ctx.restore();
}
export const paperThumbnail: StyleThumbnail = {
  frame: '#fffdf3',
  image: '#aebc9d',
  border: 2,
  bottom: 2,
  tiles: [
    { x: 0.08, y: 0.17, w: 0.41, h: 0.68, angle: -0.16 },
    { x: 0.51, y: 0.12, w: 0.41, h: 0.68, angle: 0.14 },
  ],
};
