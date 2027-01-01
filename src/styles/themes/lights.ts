import { spotlight } from '../spotlight';
import { shapedFrame } from '../curved';
import { masonry } from '../masonry';
import { metrics } from '../shared';
import type { CollageStyle, FrameShape } from '../types';
import { insetLayout, tint } from './shared';

const stepped: FrameShape = {
  path(w, h) {
    const x = w / 2,
      y = h / 2;
    return `M${-x} ${-0.65 * y} h${w * 0.09} v${-h * 0.09} h${w * 0.09} V${-y}
      H${x * 0.64} v${h * 0.085} h${w * 0.09} v${h * 0.09} H${x}
      V${0.65 * y} h${-w * 0.09} v${h * 0.09} h${-w * 0.09} V${y}
      H${-x * 0.64} v${-h * 0.085} h${-w * 0.09} v${-h * 0.09} H${-x} Z`;
  },
};

export const deco: CollageStyle = {
  name: 'Art Deco',
  note: 'Stepped gold frames on a peacock fan pattern.',
  canRemix: false,
  decorationLabel: 'Golden fans',
  thumbnail: {
    ...spotlight.thumbnail,
    background: '#113535',
    frame: '#e2bd77',
    image: '#66988c',
    border: 1,
    bottom: 1,
  },
  layout: insetLayout(spotlight.layout, 0.014),
  shape: stepped,
  frame: (w, h) => metrics(w, h, 0.041),
  drawFrame(ctx, { width, height, metrics }) {
    const gold = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
    gold.addColorStop(0, '#c09446');
    gold.addColorStop(0.5, '#fff0b6');
    gold.addColorStop(1, '#c68b3d');
    ctx.fillStyle = gold;
    ctx.fill(new Path2D(stepped.path(width, height)));
    ctx.strokeStyle = '#23413e';
    ctx.lineWidth = metrics.border * 0.27;
    ctx.stroke(new Path2D(stepped.path(width - metrics.border, height - metrics.border)));
  },
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#062e31eb');
    if (!scene.settings.decorations) return;
    ctx.strokeStyle = '#d7b16db3';
    ctx.lineWidth = 0.17;
    const fan = new Path2D(
      'M-6 0 Q-6 -5 0 -8 Q6 -5 6 0 M-6 0 L0 4 L6 0 M-5 -3 L0 4 L5 -3 M-3 -5 L0 4 L3 -5 M0 4 V-8',
    );
    for (let row = 0; row < 15; row++) {
      for (let col = 0; col < 10; col++) {
        ctx.save();
        ctx.translate(col * 12 - (row % 2) * 6, row * 8);
        ctx.stroke(fan);
        ctx.restore();
      }
    }
  },
};

const bevel: FrameShape = {
  path(w, h) {
    const x = w / 2,
      y = h / 2;
    return `M${-x} ${-y} H${x * 0.65} L${x} ${-y * 0.65} V${y} H${-x * 0.65} L${-x} ${y * 0.65} Z`;
  },
};

export const neon: CollageStyle = {
  name: 'Neon',
  note: 'Electric frames over a retro sunset.',
  canRemix: true,
  decorationLabel: 'Sunset and grid',
  thumbnail: {
    ...masonry.thumbnail,
    background: '#241541',
    frame: '#ff78bd',
    image: '#5bcbe5',
    border: 1,
    bottom: 1,
  },
  layout: insetLayout(masonry.layout, 0.045, 0.105, 0.11),
  ...shapedFrame(bevel, '#fffbff', 0.026),
  drawFrame(ctx, { index, width, height, metrics }) {
    const color = index % 2 ? '#3fe6ee' : '#ff54bf';
    ctx.shadowColor = color;
    ctx.shadowBlur = metrics.border * 1.6;
    ctx.fillStyle = color;
    ctx.fill(new Path2D(bevel.path(width, height)));
  },
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#150e30ee');
    if (!scene.settings.decorations) return;
    const sky = ctx.createLinearGradient(0, 0, 0, 100);
    sky.addColorStop(0, '#2d166f88');
    sky.addColorStop(0.82, '#de3180bb');
    sky.addColorStop(0.83, '#47196499');
    sky.addColorStop(1, '#16183866');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 100, 100);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(50, 12, 10 / scene.settings.ratio, 10, 0, 0, 2 * Math.PI);
    ctx.clip();
    const sun = ctx.createLinearGradient(0, 2, 0, 15);
    sun.addColorStop(0, '#ffdd67');
    sun.addColorStop(1, '#ff4383');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 2, 100, 4);
    for (let i = 0; i < 7; i++) ctx.fillRect(0, 6.3 + i * 1.45, 100, 1.2 - i * 0.1);
    ctx.restore();
    ctx.strokeStyle = '#dc86ffaf';
    ctx.lineWidth = 0.2;
    ctx.beginPath();
    for (let i = -9; i <= 9; i++) {
      ctx.moveTo(50 + i * 5, 83);
      ctx.lineTo(50 + i * 14, 100);
    }
    for (const y of [83, 84, 86, 89, 93, 98]) {
      ctx.moveTo(0, y);
      ctx.lineTo(100, y);
    }
    ctx.stroke();
  },
};
