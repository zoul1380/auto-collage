import { bubbles, shapedFrame } from './curved';
import { random } from './shared';
import type { CollageStyle, FrameShape } from './types';

const heart: FrameShape = {
  path(w, h) {
    const x = w / 2,
      y = h / 2;
    return `M0 ${y}
      C${-0.25 * x} ${0.73 * y} ${-x} ${0.26 * y} ${-x} ${-0.36 * y}
      C${-x} ${-1.03 * y} ${-0.35 * x} ${-1.24 * y} 0 ${-0.67 * y}
      C${0.35 * x} ${-1.24 * y} ${x} ${-1.03 * y} ${x} ${-0.36 * y}
      C${x} ${0.26 * y} ${0.25 * x} ${0.73 * y} 0 ${y} Z`;
  },
};

export const hearts: CollageStyle = {
  name: 'Hearts',
  note: 'Heart-shaped prints with rose stitching.',
  canRemix: true,
  decorationLabel: 'Rose stitching',
  thumbnail: {
    frame: '#fffdf5',
    image: '#c57078',
    border: 1,
    bottom: 1,
    tiles: [
      { x: 0, y: 0.06, w: 0.53, h: 0.65, angle: -0.16 },
      { x: 0.47, y: 0.28, w: 0.52, h: 0.64, angle: 0.17 },
    ],
  },
  layout(count, settings, aspects) {
    const rng = random(settings.seed);
    return bubbles.layout(count, settings, aspects).map((tile) => ({
      ...tile,
      x: tile.x + tile.w * 0.03,
      y: tile.y + tile.h * 0.06,
      w: tile.w * 0.94,
      h: tile.h * 0.88,
      angle: (rng() - 0.5) * 0.25,
    }));
  },
  ...shapedFrame(heart, '#bd5869', 0.055, true),
};

const flower: FrameShape = {
  path(w, h) {
    const step = Math.PI / 6;
    const point = (angle: number, radius: number) =>
      `${Math.cos(angle) * radius * w} ${Math.sin(angle) * radius * h}`;
    let path = `M${point(-step / 2, 0.44)}`;
    for (let i = 0; i < 12; i++) {
      path += ` Q${point(i * step, 0.575)} ${point((i + 0.5) * step, 0.44)}`;
    }
    return path + ' Z';
  },
};

export const petals: CollageStyle = {
  name: 'Petals',
  note: 'Scalloped blooms framed by little leaves.',
  canRemix: false,
  decorationLabel: 'Botanical leaves',
  thumbnail: {
    frame: '#fffdf5',
    image: '#bc8475',
    border: 1,
    bottom: 1,
    tiles: [
      { x: 0, y: 0.02, w: 0.55, h: 0.73, angle: 0 },
      { x: 0.51, y: 0.32, w: 0.49, h: 0.65, angle: 0 },
    ],
  },
  layout: bubbles.layout,
  ...shapedFrame(flower, '#ce8c73'),
  drawBackground(ctx, { width, height, tiles, settings }) {
    if (!settings.decorations) return;
    for (const tile of tiles) {
      ctx.save();
      ctx.translate((tile.x + tile.w / 2) * width, (tile.y + tile.h / 2) * height);
      ctx.scale(tile.w * width, tile.h * height);
      for (let side = 0; side < 2; side++) {
        ctx.fillStyle = '#739174';
        ctx.fill(new Path2D('M.21 .32 Q.26 .51 .49 .46 Q.43 .29 .21 .32'));
        ctx.fillStyle = '#9dab73';
        ctx.fill(new Path2D('M.26 .31 Q.46 .35 .49 .16 Q.31 .14 .26 .31'));
        ctx.rotate(Math.PI);
      }
      ctx.restore();
    }
  },
};
