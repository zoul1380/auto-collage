import type { Tile } from '../model';
import type { CollageStyle } from './types';
import { contrastInk, metrics, paperFrame, paperTexture, random } from './shared';

function lines(count: number, ratio: number) {
  if (!count) return [];
  const rows = Math.max(1, Math.round(Math.sqrt(count / ratio)));
  const pitch = 0.92 / rows;
  return Array.from({ length: rows }, (_, row) => ({
    columns: Math.floor(count / rows) + Number(row < count % rows),
    y: 0.04 + (row + 0.08) * pitch,
    sag: pitch * 0.09,
    pitch,
  }));
}

export const photoLine: CollageStyle = {
  name: 'Photo Line',
  note: 'Little prints clipped to a string.',
  canRemix: true,
  decorationLabel: 'Wooden clips',
  thumbnail: {
    frame: '#fffdf5',
    image: '#92a68d',
    border: 2,
    bottom: 3,
    tiles: [
      { x: 0.06, y: 0.27, w: 0.41, h: 0.62, angle: 0.1 },
      { x: 0.54, y: 0.27, w: 0.41, h: 0.62, angle: -0.1 },
    ],
    detail: { path: 'M0 4 Q24 14 48 4 M14 5 V12 M34 5 V12', color: '#926743' },
  },
  layout(count, { ratio, spacing, seed }) {
    const rng = random(seed);
    const gap = spacing / 1000;
    const tiles: Tile[] = [];
    for (const { columns, y, sag, pitch } of lines(count, ratio)) {
      const cell = 0.9 / columns;
      const w = Math.min(cell * 0.92, pitch / ratio) - gap;
      const h = Math.min(pitch * 0.77, cell * ratio * 1.32) - gap;
      for (let col = 0; col < columns; col++) {
        const anchor = 0.05 + (col + 0.5) * cell;
        const angle = (1 - 2 * anchor) * 0.09 + (rng() - 0.5) * 0.07;
        // Rotate around the clip at the top of the print.
        tiles.push({
          x: anchor - w / 2 - (Math.sin(angle) * h) / (2 * ratio),
          y: y + 4 * sag * anchor * (1 - anchor) + ((Math.cos(angle) - 1) * h) / 2,
          w,
          h,
          angle,
        });
      }
    }
    return tiles;
  },
  frame: (w, h) => metrics(w, h, 0.05, 2),
  drawBackground(ctx, scene) {
    paperTexture(ctx, scene);
    ctx.strokeStyle = contrastInk(scene.settings.background);
    ctx.lineWidth = scene.edge * 0.002;
    for (const { y, sag } of lines(scene.tiles.length, scene.settings.ratio)) {
      ctx.beginPath();
      ctx.moveTo(0, y * scene.height);
      ctx.quadraticCurveTo(
        scene.width / 2,
        (y + 2 * sag) * scene.height,
        scene.width,
        y * scene.height,
      );
      ctx.stroke();
    }
  },
  drawFrame: paperFrame,
  drawDecorations(ctx, { height, metrics }) {
    ctx.translate(0, -height / 2);
    ctx.scale(metrics.border, metrics.border);
    ctx.fillStyle = '#94653f';
    ctx.fillRect(-0.4, -1.55, 0.8, 2.95);
    ctx.fillStyle = '#dcad74';
    ctx.fillRect(-0.4, -1.55, 0.62, 2.8);
    ctx.fillStyle = '#695646';
    ctx.fillRect(-0.42, -0.36, 0.84, 0.22);
  },
};
