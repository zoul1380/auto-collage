import { ellipse, shapedFrame } from '../curved';
import { printRows } from '../prints';
import { flatFrame, metrics, paperThumbnail, printLayout } from '../shared';
import type { CollageStyle } from '../types';
import { insetLayout, scatter, tint } from './shared';

const partyColors = ['#dd5968', '#f4ac39', '#3c9c98', '#9a71b6', '#4680b2'];

export const birthday: CollageStyle = {
  name: 'Birthday',
  note: 'Party prints under a string of pennants.',
  canRemix: true,
  decorationLabel: 'Bunting and confetti',
  thumbnail: {
    ...paperThumbnail,
    background: '#ffebcd',
    image: '#df747c',
    tiles: [
      { x: 0.11, y: 0.3, w: 0.38, h: 0.6, angle: -0.09 },
      { x: 0.53, y: 0.3, w: 0.38, h: 0.6, angle: 0.1 },
    ],
    detail: { path: 'M0 2 Q24 9 48 2 M6 3l3 5 3-4 M21 5l3 5 3-5 M36 4l3 4 3-5', color: '#33807e' },
  },
  layout: insetLayout(printLayout, 0, 0.09, 0.01),
  frame: (w, h) => metrics(w, h, 0.05, 1.6),
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#fff1ce57');
    if (!scene.settings.decorations) return;
    scatter(ctx, scene.settings.seed, 210, (i) => {
      ctx.fillStyle = partyColors[i % partyColors.length];
      if (i % 3) ctx.fillRect(-0.32, -0.8, 0.64, 1.6);
      else {
        ctx.beginPath();
        ctx.arc(0, 0, 0.52, 0, 2 * Math.PI);
        ctx.fill();
      }
    });
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.quadraticCurveTo(50, 12, 100, 1);
    ctx.strokeStyle = '#70503a';
    ctx.lineWidth = 0.28;
    ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      ctx.save();
      ctx.translate(t * 100, 1 + 22 * t * (1 - t));
      ctx.rotate(Math.atan(0.22 * (1 - 2 * t)));
      ctx.fillStyle = partyColors[i % partyColors.length];
      ctx.fill(new Path2D('M-2.9 0 H2.9 L0 6.8 Z'));
      ctx.restore();
    }
  },
  drawFrame(ctx, frame) {
    const { width, height, metrics, index } = frame;
    ctx.shadowColor = '#59402338';
    ctx.shadowBlur = metrics.border * 0.65;
    ctx.shadowOffsetY = metrics.border * 0.32;
    flatFrame(ctx, frame);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = partyColors[index % partyColors.length];
    ctx.fillRect(-width / 2, height / 2 - metrics.border * 0.44, width, metrics.border * 0.44);
  },
};

export const garden: CollageStyle = {
  name: 'Garden',
  note: 'Oval portraits between olive branches.',
  canRemix: false,
  decorationLabel: 'Olive sprigs',
  thumbnail: {
    frame: '#fff8dd',
    image: '#759168',
    background: '#e3ead1',
    border: 1.6,
    bottom: 1.6,
    tiles: [{ x: 0.24, y: 0.04, w: 0.52, h: 0.92, angle: 0 }],
    detail: {
      path: 'M13 34 Q1 19 11 4 M5 11 L7 18 L12 13 M35 2 Q47 17 37 32 M43 25 L41 18 L36 23',
      color: '#557348',
    },
  },
  layout: insetLayout(printRows(0.83), 0.07, 0.035),
  ...shapedFrame(ellipse, '#b39149', 0.053),
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#b4c39938');
    if (!scene.settings.decorations) return;
    const leaf = new Path2D('M0 0 Q-2.8 -3 0 -7 Q2.8 -3 0 0');
    for (let side = 0; side < 2; side++) {
      ctx.strokeStyle = '#738254';
      ctx.lineWidth = 0.3;
      ctx.beginPath();
      ctx.moveTo(17, 102);
      ctx.quadraticCurveTo(-5, 48, 11, -2);
      ctx.stroke();
      for (let i = 0; i < 20; i++) {
        const t = i / 20;
        ctx.save();
        ctx.translate(17 - 44 * t + 38 * t * t, 102 - 108 * t + 4 * t * t);
        ctx.rotate(Math.atan((76 * t - 44) / 104));
        ctx.fillStyle = i % 3 === 0 ? '#557457' : '#89996c';
        ctx.rotate(i % 2 ? 0.8 : -0.8);
        ctx.fill(leaf);
        if (i % 3 === 0) {
          ctx.fillStyle = '#c59a55';
          ctx.beginPath();
          ctx.arc(1.1, -0.2, 0.85, 0, 2 * Math.PI);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.translate(100, 100);
      ctx.rotate(Math.PI);
    }
  },
};

export const midnight: CollageStyle = {
  name: 'Midnight',
  note: 'Gilded windows under a crescent moon.',
  canRemix: false,
  decorationLabel: 'Moon and stars',
  thumbnail: {
    background: '#1a2749',
    frame: '#f7d696',
    image: '#7884b9',
    border: 1,
    bottom: 1,
    tiles: [
      { x: 0.09, y: 0.24, w: 0.39, h: 0.69, angle: 0 },
      { x: 0.52, y: 0.24, w: 0.39, h: 0.69, angle: 0 },
    ],
    detail: {
      path: 'M24 2 a3 3 0 1 0 3 4 Q23 7 24 2 M6 4v4 M4 6h4 M40 4v4 M38 6h4',
      color: '#f8cc80',
    },
  },
  layout: insetLayout(printRows(0.76), 0.02, 0.13, 0.02),
  ...shapedFrame(
    {
      path(w, h) {
        const x = w / 2,
          y = h / 2;
        return `M0 ${-y} Q${x} ${-y * 0.62} ${x} 0 V${y} H${-x} V0 Q${-x} ${-y * 0.62} 0 ${-y} Z`;
      },
    },
    '#b08340',
    0.04,
  ),
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#0d1737f0');
    const sky = ctx.createLinearGradient(0, 0, 0, 100);
    sky.addColorStop(0, '#0e163b99');
    sky.addColorStop(1, '#78569088');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 100, 100);
    if (!scene.settings.decorations) return;
    ctx.fillStyle = '#ffdf9f';
    const spark = new Path2D('M0 -1.2 Q0 0 .9 0 Q0 0 0 1.2 Q0 0 -.9 0 Q0 0 0 -1.2');
    scatter(ctx, 17, 260, (i) => {
      if (i % 4 === 0) ctx.fill(spark);
      else ctx.fillRect(0, 0, 0.32, 0.32);
    });
    ctx.fill(new Path2D('M51 2 A5.7 5.7 0 1 0 56 10 Q47 11 51 2'));
    ctx.strokeStyle = '#d8b572';
    ctx.lineWidth = 0.16;
    for (const x of [9, 21, 34, 66, 79, 91]) {
      const y = x === 21 || x === 79 ? 10 : 6;
      ctx.fillRect(x, 0, 0.13, y);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1.75, 1.75);
      ctx.fill(spark);
      ctx.restore();
    }
  },
};
