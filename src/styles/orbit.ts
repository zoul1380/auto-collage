import type { Tile } from '../model';
import { ellipse, shapedFrame } from './curved';
import { contrastInk, random } from './shared';
import type { CollageStyle } from './types';

function orbits(count: number) {
  if (count < 3) return [];
  if (count <= 13) return [{ radius: count <= 8 ? 0.34 : 0.375, length: count - 1 }];
  const inner = Math.round((count - 1) * 0.35);
  return [
    { radius: 0.225, length: inner },
    { radius: 0.4, length: count - inner - 1 },
  ];
}

export const orbit: CollageStyle = {
  name: 'Orbit',
  note: 'A constellation around your first photo.',
  canRemix: true,
  decorationLabel: 'Stars and orbital paths',
  thumbnail: {
    background: '#344556',
    frame: '#f8dfb2',
    image: '#ddba85',
    border: 0.45,
    bottom: 0.45,
    tiles: [
      { x: 0.34, y: 0.29, w: 0.32, h: 0.42, angle: 0 },
      { x: 0.08, y: 0.32, w: 0.2, h: 0.267, angle: 0 },
      { x: 0.53, y: 0.04, w: 0.16, h: 0.21, angle: 0 },
      { x: 0.74, y: 0.45, w: 0.2, h: 0.267, angle: 0 },
      { x: 0.3, y: 0.73, w: 0.16, h: 0.21, angle: 0 },
    ],
  },
  layout(count, { ratio, spacing, seed }) {
    if (!count) return [];
    const gap = spacing / 1000;
    const tiles: Tile[] = [];
    function place(x: number, y: number, diameter: number) {
      const w = (diameter - gap) / Math.max(ratio, 1);
      const h = (diameter - gap) * Math.min(1, ratio);
      tiles.push({ x: x - w / 2, y: y - h / 2, w, h, angle: 0 });
    }
    if (count === 1) place(0.5, 0.5, 0.84);
    if (count === 2) {
      const tilt = seed % 2 ? 0.17 : -0.17;
      place(0.3, 0.5 - tilt, 0.54);
      place(0.7, 0.5 + tilt, 0.48);
    }
    const rings = orbits(count);
    rings.forEach(({ radius, length }, ring) => {
      // Limit the diameter by both the adjacent orbit and the chord between neighbors.
      const diameter = Math.min(
        2 * radius * Math.sin(Math.PI / length),
        rings.length === 1 ? 0.96 - 2 * radius : 0.16,
      );
      if (ring === 0) place(0.5, 0.5, 2 * radius - diameter);
      for (let i = 0; i < length; i++) {
        const angle = (2 * Math.PI * i) / length + (seed - 1) * 2.4 + ring + Math.PI / 4;
        place(0.5 + Math.cos(angle) * radius, 0.5 + Math.sin(angle) * radius, diameter);
      }
    });
    return tiles;
  },
  ...shapedFrame(ellipse, '#ae8341', 0.034),
  drawBackground(ctx, { width, height, edge, settings, tiles }) {
    if (!settings.decorations) return;
    const rng = random(settings.seed);
    ctx.strokeStyle = contrastInk(settings.background);
    ctx.globalAlpha = 0.36;
    ctx.lineWidth = edge * 0.0014;
    ctx.setLineDash([edge * 0.004, edge * 0.007]);
    for (const { radius } of orbits(tiles.length)) {
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2, width * radius, height * radius, 0, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#c39751';
    const star = new Path2D('M0 -1 Q0 0 .85 0 Q0 0 0 1 Q0 0 -.85 0 Q0 0 0 -1');
    for (let i = 0; i < 64; i++) {
      ctx.save();
      ctx.translate((0.02 + rng() * 0.96) * width, (0.02 + rng() * 0.96) * height);
      const size = edge * (0.003 + rng() ** 3 * 0.014);
      ctx.scale(size, size);
      ctx.fill(star);
      ctx.restore();
    }
  },
};
