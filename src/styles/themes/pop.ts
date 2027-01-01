import { mosaic } from '../mosaic';
import { flatFrame, metrics, random } from '../shared';
import type { Tile } from '../../model';
import type { CollageStyle } from '../types';
import { insetLayout, tint } from './shared';

const comicPanels = insetLayout(mosaic.layout, 0.02);

export const comic: CollageStyle = {
  name: 'Comic',
  note: 'Bold ink panels with halftone dots.',
  canRemix: true,
  decorationLabel: 'Pop art bursts',
  thumbnail: {
    background: '#ffdb54',
    frame: '#242336',
    image: '#f1774d',
    border: 1.5,
    bottom: 1.5,
    tiles: [
      { x: 0.06, y: 0.12, w: 0.49, h: 0.76, angle: -0.07 },
      { x: 0.58, y: 0.08, w: 0.36, h: 0.4, angle: 0.04 },
      { x: 0.56, y: 0.5, w: 0.4, h: 0.4, angle: 0.04 },
    ],
  },
  layout(count, settings, aspects) {
    const rng = random(settings.seed);
    return comicPanels(count, settings, aspects).map((tile) => ({
      ...tile,
      angle: (rng() - 0.5) * 0.075,
    }));
  },
  frame: (w, h) => metrics(w, h, 0.04),
  drawFrame(ctx, frame) {
    const offset = frame.metrics.border * 0.56;
    ctx.shadowColor = '#202230';
    ctx.shadowOffsetX = offset;
    ctx.shadowOffsetY = offset;
    flatFrame(ctx, frame, '#202230');
    ctx.shadowColor = 'transparent';
    const d = frame.metrics.border * 0.76;
    ctx.fillStyle = '#fffdf1';
    ctx.fillRect(
      -frame.width / 2 + d,
      -frame.height / 2 + d,
      frame.width - 2 * d,
      frame.height - 2 * d,
    );
  },
  drawBackground(ctx, scene) {
    tint(ctx, scene, '#ffd23abd');
    if (!scene.settings.decorations) return;
    ctx.fillStyle = '#e262356b';
    ctx.beginPath();
    for (let row = 0; row < 52; row++) {
      for (let x = row % 2; x < 101; x += 2) {
        ctx.moveTo(x + 0.42, row * 2);
        ctx.arc(x, row * 2, 0.42, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    const burst = new Path2D('M0 0 L26 0 15 4 28 10 8 8 9 27 4 15 0 30 Z');
    ctx.fillStyle = '#ef5a39';
    ctx.strokeStyle = '#272435';
    ctx.lineWidth = 0.55;
    for (let i = 0; i < 2; i++) {
      ctx.fill(burst);
      ctx.stroke(burst);
      ctx.translate(100, 100);
      ctx.rotate(Math.PI);
      ctx.fillStyle = '#4aa1cd';
    }
  },
};

export const vinyl: CollageStyle = {
  name: 'Vinyl',
  note: 'Square album covers with records tucked inside.',
  canRemix: false,
  decorationLabel: 'Grooves and labels',
  thumbnail: {
    background: '#e8cfa9',
    frame: '#302837',
    image: '#c47c54',
    border: 2,
    bottom: 2,
    tiles: [{ x: 0.07, y: 0.1, w: 0.6, h: 0.8, angle: 0 }],
    detail: {
      path: 'M33 6 A12 12 0 0 1 33 30 M33 8 A10 10 0 0 1 33 28 M33 10 A8 8 0 0 1 33 26',
      color: '#292432',
    },
  },
  layout(count, { ratio, spacing }) {
    if (!count) return [];
    // A sleeve and the exposed part of the record take 1.38 square widths.
    const rows = Math.min(count, Math.max(1, Math.round(Math.sqrt((1.38 * count) / ratio))));
    const tiles: Tile[] = [];
    const pitch = Math.min(0.92 / rows, (0.92 * ratio) / (Math.ceil(count / rows) * 1.38));
    const size = pitch - spacing / 1000;
    for (let row = 0; row < rows; row++) {
      const length = Math.ceil((count - tiles.length) / (rows - row));
      for (let col = 0; col < length; col++) {
        tiles.push({
          x: 0.5 + (((col - (length - 1) / 2) * pitch - 0.5 * size) * 1.38) / ratio,
          y: 0.5 + (row - (rows - 1) / 2) * pitch - size / 2,
          w: size / ratio,
          h: size,
          angle: 0,
        });
      }
    }
    return tiles;
  },
  frame: (w, h) => metrics(w, h, 0.045),
  drawFrame(ctx, frame) {
    ctx.save();
    ctx.scale(frame.width, frame.height);
    ctx.translate(0.39, 0);
    ctx.fillStyle = '#21202a';
    ctx.beginPath();
    ctx.arc(0, 0, 0.48, 0, Math.PI * 2);
    ctx.fill();
    if (frame.settings.decorations) {
      ctx.lineWidth = 0.005;
      ctx.strokeStyle = '#55515c';
      for (let i = 0; i < 13; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 0.225 + i * 0.019, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = ['#dd5d4e', '#e4ad42', '#6bb9b6'][frame.index % 3];
      ctx.beginPath();
      ctx.arc(0, 0, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffaed24';
      ctx.beginPath();
      ctx.arc(0, 0, 0.47, -0.96, -0.5);
      ctx.arc(0, 0, 0.22, -0.5, -0.96, true);
      ctx.fill();
    }
    ctx.restore();
    ctx.shadowColor = '#25192358';
    ctx.shadowBlur = frame.width * 0.03;
    ctx.shadowOffsetX = frame.width * 0.02;
    flatFrame(ctx, frame);
  },
};
