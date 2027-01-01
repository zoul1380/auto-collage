import { bubbles, ellipse, shapedFrame } from '../curved';
import { printRows } from '../prints';
import { paperFrame, metrics, random, paperTexture } from '../shared';
import type { CollageStyle } from '../types';
import { insetLayout, tint } from './shared';

export const seaside: CollageStyle = {
  name: 'Seaside',
  note: 'Brass portholes above the surf.',
  canRemix: false,
  decorationLabel: 'Surf and gulls',
  thumbnail: {
    background: '#b5dce0',
    frame: '#d9ac69',
    image: '#477e92',
    border: 1.6,
    bottom: 1.6,
    tiles: [
      { x: 0.05, y: 0.17, w: 0.43, h: 0.57, angle: 0 },
      { x: 0.52, y: 0.17, w: 0.43, h: 0.57, angle: 0 },
    ],
    detail: { path: 'M0 31 q6 -4 12 0 t12 0 t12 0 t12 0', color: '#387587' },
  },
  layout: insetLayout(bubbles.layout, 0.018, 0.108, 0.115),
  ...shapedFrame(ellipse, '#7d502c', 0.066),
  drawFrame(ctx, { width, height, metrics }) {
    ctx.fillStyle = '#d6ab69';
    ctx.fill(new Path2D(ellipse.path(width, height)));
    ctx.fillStyle = '#fff7e6';
    ctx.fill(
      new Path2D(ellipse.path(width - 1.55 * metrics.border, height - 1.55 * metrics.border)),
    );
  },
  drawDecorations(ctx, { width, metrics }) {
    const radius = (width - metrics.border) / 2;
    ctx.fillStyle = '#795334';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.arc(radius, 0, metrics.border * 0.14, 0, 2 * Math.PI);
      ctx.fill();
      ctx.rotate(Math.PI / 6);
    }
  },
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#b9e4eb77');
    if (!scene.settings.decorations) return;
    const sky = ctx.createLinearGradient(0, 0, 0, 100);
    sky.addColorStop(0, '#61c4e058');
    sky.addColorStop(0.64, '#fff8da55');
    sky.addColorStop(1, '#ebb47166');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 100, 100);
    ctx.fillStyle = '#efa551';
    ctx.beginPath();
    ctx.ellipse(81, 7, 4.6 / scene.settings.ratio, 4.6, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#355e68';
    ctx.lineWidth = 0.42;
    ctx.lineCap = 'round';
    ctx.stroke(
      new Path2D(
        'M7 7 q3 -1 5 2 q2 -3 5 -2 M19 4 q2 -.4 3 1.3 q1 -2 3 -1.3 M25 9 q2 -.4 3 1.3 q1 -2 3 -1.3',
      ),
    );
    const surf = ['#fbfffb', '#7dc5c4', '#469da7', '#2b728d'];
    surf.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      const y = 90 + i * 2.6;
      ctx.moveTo(-5, 105);
      for (let x = -5; x <= 105; x++) {
        ctx.lineTo(x, y + 1.35 * Math.sin(x * 0.26 + i * 0.9));
      }
      ctx.lineTo(105, 105);
      ctx.fill();
    });
  },
};

const mailRows = insetLayout(printRows(1.32), 0.055, 0.095, 0.052);
export const airMail: CollageStyle = {
  name: 'Air Mail',
  note: 'Postcards with a striped airmail border.',
  canRemix: true,
  decorationLabel: 'Flight path',
  thumbnail: {
    background: '#fff1cf',
    frame: '#fffcf0',
    image: '#678fa1',
    border: 2,
    bottom: 3,
    tiles: [{ x: 0.11, y: 0.15, w: 0.78, h: 0.7, angle: -0.07 }],
    detail: { path: 'M0 1 H48 M0 35 H48', color: '#bf4e44', dash: '4 4' },
  },
  layout(count, settings, aspects) {
    const rng = random(settings.seed);
    return mailRows(count, settings, aspects).map((tile) => ({
      ...tile,
      angle: (rng() - 0.5) * 0.09,
    }));
  },
  frame: (w, h) => metrics(w, h, 0.043, 2.4),
  drawFrame: paperFrame,
  drawBackground(ctx, scene) {
    paperTexture(ctx, scene);
    tint(ctx, scene, '#efcf963b');
    ctx.fillStyle = '#fdf5dd';
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.strokeRect(1.7, 1.7, 96.6, 96.6);
    ctx.save();
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 ? '#bb4f42' : '#3b6984';
        const x = 2 + 6 * i;
        ctx.beginPath();
        ctx.moveTo(x, 2.8);
        ctx.lineTo(x + 1.35, 0.6);
        ctx.lineTo(x + 4.9, 0.6);
        ctx.lineTo(x + 3.55, 2.8);
        ctx.fill();
      }
      ctx.translate(100, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.restore();
    if (!scene.settings.decorations) return;
    ctx.lineWidth = 0.29;
    ctx.strokeStyle = '#4b7483';
    ctx.setLineDash([1, 0.63]);
    ctx.stroke(new Path2D('M8 9 C25 2 49 14 50 7 C50 3 41 6 47 9 S77 10 85 7'));
    ctx.translate(89, 6.8);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#ae473c';
    ctx.fill(
      new Path2D(
        'M-4 -1 L-2.6 -.4 H-1 L-2 -3 H-1 L1 -.4 H3 Q5 0 3 .4 H1 L-1 3 H-2 L-1 .4 H-2.6 L-4 1 Z',
      ),
    );
  },
};
