import type { CollageStyle } from './types';
import { flatFrame, gridLayout, metrics } from './shared';
export const filmstrip: CollageStyle = {
  canRemix: false,
  name: 'Filmstrip',
  note: 'A cinematic roll of your favorite scenes.',
  decorationLabel: 'Film perforations & numbers',
  thumbnail: {
    background: '#26332e',
    frame: '#26332e',
    image: '#b9bfa5',
    border: 3,
    bottom: 3,
    tiles: [
      { x: 0.04, y: 0.04, w: 0.92, h: 0.43, angle: 0 },
      { x: 0.04, y: 0.53, w: 0.92, h: 0.43, angle: 0 },
    ],
  },
  layout: (count, settings, aspects) => gridLayout(count, settings, aspects, 0.06, 1.65),
  frame: (w, h) => metrics(w, h, 0.13),
  drawFrame: (ctx, frame) => flatFrame(ctx, frame, '#202923'),
  drawDecorations(ctx, frame) {
    const border = frame.metrics.border,
      hole = border * 0.45;
    ctx.fillStyle = '#e4d9b8';
    const count = Math.max(3, Math.floor(frame.width / (hole * 2.3)));
    for (let i = 0; i < count; i++) {
      const x = -frame.width / 2 + ((i + 0.5) * frame.width) / count - hole / 2;
      ctx.fillRect(x, -frame.height / 2 + border * 0.25, hole, hole);
      if (i < count - 2) ctx.fillRect(x, frame.height / 2 - border * 0.7, hole, hole);
    }
    ctx.font = `${border * 0.6}px monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(
      String(frame.index + 1).padStart(2, '0'),
      frame.width / 2 - border * 0.3,
      frame.height / 2 - border * 0.17,
    );
  },
};
