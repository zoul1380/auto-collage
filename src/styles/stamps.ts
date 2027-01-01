import type { CollageStyle } from './types';
import { printLayout, metrics, paperTexture } from './shared';

export const stamps: CollageStyle = {
  name: 'Stamps',
  note: 'Perforated paper and vintage postmarks.',
  canRemix: true,
  decorationLabel: 'Ink postmarks',
  thumbnail: {
    background: '#d7cbb9',
    frame: '#fffdf5',
    image: '#b5775b',
    border: 3,
    bottom: 3,
    tiles: [{ x: 0.17, y: 0.09, w: 0.66, h: 0.82, angle: 0 }],
    detail: { path: 'M8 3 H40 V33 H8 Z', color: '#d7cbb9', dash: '2 2' },
  },
  layout: printLayout,
  frame: (w, h) => metrics(w, h, 0.085),
  drawBackground: paperTexture,
  drawFrame(ctx, { width, height, metrics }) {
    const border = metrics.border;
    const radius = border * 0.28;
    // Walk clockwise around the paper, cutting a semicircle into each edge.
    ctx.beginPath();
    ctx.translate(-width / 2, -height / 2);
    ctx.moveTo(0, 0);
    for (const length of [width, height, width, height]) {
      const holes = Math.round(length / border);
      for (let i = 0; i < holes; i++) {
        ctx.arc(((i + 0.5) * length) / holes, 0, radius, Math.PI, 0, true);
      }
      ctx.lineTo(length, 0);
      ctx.translate(length, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.closePath();
    ctx.fillStyle = '#fffdf5';
    ctx.shadowColor = '#4d362632';
    ctx.shadowBlur = border * 0.45;
    ctx.shadowOffsetY = border * 0.16;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#996047';
    ctx.lineWidth = border * 0.08;
    const inset = border * 0.76;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  },
  drawDecorations(ctx, { width, height, metrics, index }) {
    const unit = metrics.border;
    ctx.translate(width / 2 - unit * 1.6, height / 2 - unit * 1.5);
    ctx.rotate(index % 2 ? 0.17 : -0.2);
    ctx.scale(unit, unit);
    ctx.strokeStyle = '#353c3fcc';
    ctx.lineWidth = 0.07;
    ctx.beginPath();
    for (const radius of [1.06, 1.28]) {
      ctx.moveTo(radius, 0);
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
    }
    for (const y of [-0.32, 0, 0.32]) {
      ctx.moveTo(-3.6, y);
      ctx.bezierCurveTo(-2.6, y - 0.6, -2.3, y + 0.6, -1.4, y);
    }
    ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle;
    ctx.font = 'bold 0.9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1).padStart(2, '0'), 0, 0);
  },
};
