import { shapedFrame } from '../curved';
import { bento } from '../bento';
import { mosaic } from '../mosaic';
import { flatFrame, metrics, paperFrame, paperThumbnail, printLayout } from '../shared';
import type { CollageStyle, DrawingContext } from '../types';
import { insetLayout, scatter, tint } from './shared';

function blossom(ctx: DrawingContext, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  const petal = new Path2D('M0 0 C-.8 -.61 -.29 -1.3 0 -.95 C.29 -1.3 .8 -.61 0 0');
  ctx.strokeStyle = '#cc6880';
  ctx.lineWidth = 0.035;
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#ffdce5' : '#ffbbcd';
    ctx.fill(petal);
    ctx.stroke(petal);
    ctx.rotate((Math.PI * 2) / 5);
  }
  ctx.fillStyle = '#c25767';
  ctx.beginPath();
  ctx.arc(0, 0, 0.21, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
}

export const sakura: CollageStyle = {
  name: 'Sakura',
  note: 'Cherry blossoms and floating petals.',
  canRemix: true,
  decorationLabel: 'Cherry blossoms',
  thumbnail: {
    ...paperThumbnail,
    background: '#ffe2ea',
    image: '#c58092',
    detail: { path: 'M0 8 Q9 3 21 5 M4 8 Q5 14 11 14 M48 29 Q38 33 26 31', color: '#9b5065' },
  },
  layout: insetLayout(printLayout, 0.012, 0.046),
  frame: (w, h) => metrics(w, h, 0.035),
  drawFrame: paperFrame,
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#ffc4d477');
    if (!scene.settings.decorations) return;
    const petal = new Path2D('M0 0 Q-1 -1 0 -2 Q1 -1 0 0');
    ctx.fillStyle = '#ec8fabab';
    scatter(ctx, scene.settings.seed, 110, () => ctx.fill(petal));
    for (let side = 0; side < 2; side++) {
      ctx.strokeStyle = '#77505b';
      ctx.lineCap = 'round';
      ctx.lineWidth = 0.72;
      ctx.stroke(new Path2D('M-1 19 Q13 1 46 5 M9 10 Q7 7 20 -2 M26 5 L38 -1 M-1 8 L13 8'));
      for (const [x, y, r] of [
        [4, 13, 3],
        [10, 8, 4],
        [16, 4, 2.7],
        [19, 7, 2],
        [28, 5, 3],
        [37, 2, 2],
        [46, 5, 1.6],
      ]) {
        blossom(ctx, x, y, r);
      }
      ctx.translate(100, 100);
      ctx.rotate(Math.PI);
    }
  },
  drawDecorations(ctx, { index, width, height, metrics }) {
    const sign = index % 2 ? 1 : -1;
    blossom(
      ctx,
      sign * (width / 2 - metrics.border / 2),
      sign * (height / 2 - metrics.border / 2),
      metrics.border * 1.45,
    );
  },
};

export const autumn: CollageStyle = {
  name: 'Autumn',
  note: 'Copper frames and scattered maple leaves.',
  canRemix: true,
  decorationLabel: 'Maple leaves',
  thumbnail: {
    ...mosaic.thumbnail,
    background: '#e6b077',
    frame: '#fbedd1',
    image: '#a8653b',
    border: 1.5,
    bottom: 1.5,
  },
  layout: insetLayout(mosaic.layout, 0.048),
  frame: (w, h) => metrics(w, h, 0.046),
  drawFrame(ctx, frame) {
    flatFrame(ctx, frame, '#fff0d4');
    const d = frame.metrics.border / 2;
    ctx.strokeStyle = '#ad613d';
    ctx.lineWidth = d * 0.45;
    ctx.strokeRect(
      -frame.width / 2 + d,
      -frame.height / 2 + d,
      frame.width - 2 * d,
      frame.height - 2 * d,
    );
  },
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#d989424f');
    if (!scene.settings.decorations) return;
    const leaf = new Path2D(
      'M0 2 L-2 2.6 -1.7 1.6 -4 -.3 -3 -1 -3.2 -2.5 -1 -1.4 -1.3 -3 0 -5 1.3 -3 1 -1.4 3.2 -2.5 3 -1 4 -.3 1.7 1.6 2 2.6 Z',
    );
    const veins = new Path2D('M0 4 V-3 M-2 -1 L0 1 2 -1');
    const colors = ['#c26130', '#964231', '#c69432', '#907c3f'];
    scatter(ctx, scene.settings.seed, 92, (i) => {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill(leaf);
      ctx.strokeStyle = '#773d28b8';
      ctx.lineWidth = 0.16;
      ctx.stroke(veins);
    });
  },
};

export const snowfall: CollageStyle = {
  name: 'Snowfall',
  note: 'Frosted glass with silver snowflakes.',
  canRemix: true,
  decorationLabel: 'Snowflakes',
  thumbnail: {
    ...bento.thumbnail,
    background: '#adcada',
    image: '#678eaf',
    border: 1.1,
    bottom: 1.1,
  },
  layout: insetLayout(bento.layout, 0.045),
  ...shapedFrame(
    {
      path(w, h) {
        const x = w / 2,
          y = h / 2,
          a = w * 0.38,
          b = h * 0.38;
        return `M${-a} ${-y} H${a} L${x} ${-b} V${b} L${a} ${y} H${-a} L${-x} ${b} V${-b} Z`;
      },
    },
    '#86a2bf',
    0.044,
  ),
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#7faaccaf');
    if (!scene.settings.decorations) return;
    const branch = new Path2D('M0 0 V-3 M-.75 -2.35 L0 -1.6 .75 -2.35');
    ctx.strokeStyle = '#f6fdff';
    ctx.lineWidth = 0.29;
    ctx.lineCap = 'round';
    ctx.fillStyle = '#ffffffbd';
    scatter(ctx, 42, 230, (i) => {
      if (i % 4 === 0) {
        for (let arm = 0; arm < 6; arm++) {
          ctx.stroke(branch);
          ctx.rotate(Math.PI / 3);
        }
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  },
};
