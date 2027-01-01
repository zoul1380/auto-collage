import { arches, ellipse, shapedFrame } from '../curved';
import { petals } from '../cutouts';
import { waves } from '../bands';
import { contrastInk } from '../shared';
import { scatter, scaleArtwork } from '../themes/shared';
import { box, group, highlight } from './shared';

export const arcade = highlight(
  {
    name: 'Arcade',
    note: 'A tall central arch framed by smaller windows.',
    decorationLabel: 'Sun and brass trim',
    ...shapedFrame(arches.shape!, '#ba8443', 0.035),
    drawBackground(ctx, scene) {
      if (!scene.settings.decorations) return;
      scaleArtwork(ctx, scene);
      ctx.fillStyle = '#f9d28d';
      ctx.beginPath();
      ctx.arc(50, 54, 51, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = contrastInk(scene.settings.background, '#b3764299', '#fff1d5');
      ctx.lineWidth = 0.38;
      for (const r of [47, 49, 53, 55]) {
        ctx.beginPath();
        ctx.arc(50, 54, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      for (const y of [93, 94]) ctx.fillRect(0, y, 100, 0.45);
    },
  },
  (n, ratio) => {
    if (n === 1) return [box(0, 0.02, 0.64, 0.92), box(0.64, 0.31, 0.36, 0.63)];
    const w = n < 9 ? 0.24 : 0.29;
    const left = Math.ceil(n / 2);
    return [
      box(w, 0.02, 1 - 2 * w, 0.92),
      ...group(left, ratio, box(0, 0.18, w, 0.76), 0.72),
      ...group(n - left, ratio, box(1 - w, 0.18, w, 0.76), 0.72),
    ];
  },
  '#f3d2a0',
  '#b06a47',
  5,
);

export const halo = highlight(
  {
    name: 'Halo',
    note: 'A round portrait with a halo of cameos.',
    decorationLabel: 'Pearls and gold',
    ...shapedFrame(ellipse, '#b38741', 0.038),
    drawBackground(ctx, scene) {
      if (!scene.settings.decorations) return;
      scaleArtwork(ctx, scene);
      ctx.fillStyle = contrastInk(scene.settings.background, '#a3752e', '#ffdfa4');
      for (const r of [36, 39, 42])
        for (let i = 0; i < 132; i++) {
          const angle = (i * Math.PI) / 66;
          ctx.beginPath();
          ctx.arc(
            50 + r * Math.cos(angle),
            50 + r * Math.sin(angle),
            i % 6 ? 0.16 : 0.42,
            0,
            2 * Math.PI,
          );
          ctx.fill();
        }
    },
  },
  (n, ratio) => {
    // Limit round cameos to the chord between them, even on the short axis.
    const diameter = Math.min(0.29, 0.78 * Math.sin(Math.PI / Math.max(2, n)));
    const radius = 0.5 - diameter / 2;
    function circle(x: number, y: number, d: number) {
      const w = d / Math.max(1, ratio),
        h = d * Math.min(1, ratio);
      return box(x - w / 2, y - h / 2, w, h);
    }
    if (n === 1) return [circle(0.38, 0.46, 0.73), circle(0.8, 0.79, 0.38)];
    return [
      circle(0.5, 0.5, Math.min(0.64, 1 - diameter * 1.7)),
      ...Array.from({ length: n }, (_, i) => {
        const angle = (i * 2 * Math.PI) / n + Math.PI / 4;
        return circle(0.5 + radius * Math.cos(angle), 0.5 + radius * Math.sin(angle), diameter);
      }),
    ];
  },
  '#244843',
  '#e3b974',
  7,
  0.025,
);

export const bloom = highlight(
  {
    name: 'Bloom',
    note: 'A large blossom under a crown of petals.',
    decorationLabel: 'Wildflowers',
    ...shapedFrame(petals.shape!, '#c57166', 0.045),
    drawBackground(ctx, scene) {
      if (!scene.settings.decorations) return;
      scaleArtwork(ctx, scene);
      const petal = contrastInk(scene.settings.background, '#edb2a9', '#fffaf2');
      scatter(ctx, 17, 90, (i) => {
        if (i % 2) {
          ctx.fillStyle = '#799179';
          ctx.fill(new Path2D('M-2 0 Q0 -2 2 0 Q0 2 -2 0'));
          return;
        }
        ctx.fillStyle = i % 4 ? petal : '#da8074';
        for (let j = 0; j < 5; j++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, 1.2, 0.85, 1.28, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ca8b39';
        ctx.beginPath();
        ctx.arc(0, 0, 0.64, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  },
  (n, ratio) => {
    const band = n < 7 ? 0.3 : 0.395;
    const w = Math.min(0.91, ((1 - band) * 1.28) / ratio);
    return [
      box((1 - w) / 2, band - 0.035, w, 1.035 - band),
      ...group(n, ratio, box(0, 0, 1, band)).map((tile) => ({
        ...tile,
        y: tile.y + 0.46 * (tile.x + tile.w / 2 - 0.5) ** 2,
      })),
    ];
  },
  '#f3d5cb',
  '#cb786d',
  5,
  0.025,
);

export const dunes = highlight(
  {
    name: 'Dunes',
    note: 'A sweeping wave above rolling layers.',
    decorationLabel: 'Tidal lines',
    ...shapedFrame(waves.shape!, '#50838c', 0.03),
    drawBackground(ctx, scene) {
      if (!scene.settings.decorations) return;
      scaleArtwork(ctx, scene);
      ctx.strokeStyle = contrastInk(scene.settings.background, '#50838c80', '#fff9e899');
      ctx.lineWidth = 0.36;
      for (let y = -10; y < 116; y += 2.6) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(35, y - 26, 65, y + 26, 100, y);
        ctx.stroke();
      }
    },
  },
  (n, ratio) => {
    const h = n === 1 ? 0.64 : n < 8 ? 0.59 : 0.52;
    const a = n === 1 ? 1 : Math.ceil(n / 2);
    return [
      box(0, 0, 1, h),
      ...group(a, ratio, box(0, h, 1, n === 1 ? 1 - h : (1 - h) / 2), 1.65),
      ...group(n - a, ratio, box(0, (1 + h) / 2, 1, (1 - h) / 2), 1.65),
    ];
  },
  '#9dcdd1',
  '#317483',
  6,
  0.018,
);
