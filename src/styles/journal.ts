import { contrastInk, metrics, paperFrame, paperTexture, printLayout } from './shared';
import type { CollageStyle } from './types';

export const journal: CollageStyle = {
  name: 'Journal',
  note: 'Snapshots clipped to a spiral notebook.',
  canRemix: true,
  decorationLabel: 'Colored paper clips',
  thumbnail: {
    background: '#ebe6d8',
    frame: '#fffdf6',
    image: '#809aab',
    border: 1.5,
    bottom: 1.5,
    tiles: [
      { x: 0.24, y: 0.1, w: 0.59, h: 0.43, angle: -0.09 },
      { x: 0.34, y: 0.55, w: 0.56, h: 0.39, angle: 0.07 },
    ],
    detail: { path: 'M0 5 H6 M0 11 H6 M0 17 H6 M0 23 H6 M0 29 H6 M9 0 V36', color: '#9a7961' },
  },
  layout(count, settings, aspects) {
    return printLayout(count, { ...settings, ratio: settings.ratio * 0.9 }, aspects).map(
      (tile) => ({ ...tile, x: 0.1 + tile.x * 0.9, w: tile.w * 0.9 }),
    );
  },
  frame: (w, h) => metrics(w, h, 0.045, 1.6),
  drawFrame: paperFrame,
  drawBackground(ctx, scene) {
    paperTexture(ctx, scene);
    const { width, height, edge, settings } = scene;
    ctx.fillStyle = contrastInk(settings.background);
    ctx.globalAlpha = 0.16;
    for (let row = 1; row < 28; row++) {
      ctx.fillRect(0, (height * row) / 28, width, edge * 0.001);
    }
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = '#cb7965';
    ctx.fillRect(width * 0.114, 0, edge * 0.0016, height);
    ctx.globalAlpha = 1;
    const wire = ctx.createLinearGradient(0, 0, width * 0.07, 0);
    wire.addColorStop(0, '#5e5350');
    wire.addColorStop(0.5, '#d3c6af');
    wire.addColorStop(1, '#736257');
    for (let i = 0; i < 15; i++) {
      const y = (height * (i + 0.5)) / 15;
      ctx.fillStyle = '#433a34';
      ctx.beginPath();
      ctx.arc(width * 0.062, y, edge * 0.009, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = wire;
      ctx.lineWidth = edge * 0.006;
      ctx.beginPath();
      ctx.moveTo(0, y + height * 0.008);
      ctx.quadraticCurveTo(width * 0.043, y - height * 0.012, width * 0.062, y);
      ctx.stroke();
    }
  },
  drawDecorations(ctx, { width, height, metrics, index }) {
    ctx.translate(width * (index % 2 ? -0.32 : 0.32), -height / 2);
    ctx.rotate(index % 2 ? 0.23 : -0.17);
    ctx.scale(metrics.border, metrics.border);
    ctx.strokeStyle = ['#bd6252', '#507c81', '#c59640'][index % 3];
    ctx.lineWidth = 0.16;
    ctx.lineCap = 'round';
    ctx.stroke(
      new Path2D(
        'M.64 0 V1.78 A.62 .62 0 0 1 -.6 1.78 V-.38 A.49 .49 0 0 1 .38 -.38 V1.52 A.34 .34 0 0 1 -.3 1.52 V.36',
      ),
    );
  },
};
