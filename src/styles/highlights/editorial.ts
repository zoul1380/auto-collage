import { contrastInk, flatFrame, metrics, paperFrame, paperTexture } from '../shared';
import { scaleArtwork } from '../themes/shared';
import { box, group, highlight } from './shared';

export const cover = highlight(
  {
    name: 'Cover',
    note: 'A cover image above a row of smaller prints.',
    decorationLabel: 'Crop marks',
    frame: (w, h) => metrics(w, h, 0.012),
    drawFrame: flatFrame,
    drawBackground(ctx, scene) {
      paperTexture(ctx, scene);
      if (!scene.settings.decorations) return;
      const { width, height, settings, edge } = scene;
      ctx.strokeStyle = contrastInk(settings.background);
      ctx.lineWidth = edge * 0.0016;
      for (const x of [0.045, 0.955])
        for (const y of [0.045, 0.955]) {
          ctx.beginPath();
          ctx.moveTo(width * x, height * y);
          ctx.lineTo(width * x, height * (y < 0.5 ? 0.014 : 0.986));
          ctx.moveTo(width * x, height * y);
          ctx.lineTo(width * (x < 0.5 ? 0.014 : 0.986), height * y);
          ctx.stroke();
        }
    },
  },
  (n, ratio) => {
    const h = n < 6 ? 0.68 : n < 14 ? 0.6 : 0.51;
    return [box(0, 0, 1, h), ...group(n, ratio, box(0, h, 1, 1 - h))];
  },
  '#eeebdc',
  '#7f9e93',
  4,
  0.05,
);

export const folio = highlight(
  {
    name: 'Folio',
    note: 'A full-page portrait beside a bound collection.',
    decorationLabel: 'Brass binding',
    frame: (w, h) => metrics(w, h, 0.035),
    drawFrame: paperFrame,
    drawBackground(ctx, scene) {
      if (!scene.settings.decorations || scene.tiles.length < 2) return;
      scaleArtwork(ctx, scene);
      const fold = 63;
      const shade = ctx.createLinearGradient(fold - 3, 0, fold + 3, 0);
      shade.addColorStop(0, '#35250800');
      shade.addColorStop(0.5, '#35250860');
      shade.addColorStop(1, '#35250800');
      ctx.fillStyle = shade;
      ctx.fillRect(fold - 3, 0, 6, 100);
      for (let y = 8; y < 100; y += 7) {
        ctx.fillStyle = '#46351e';
        for (const x of [fold - 1.4, fold + 1.4]) {
          ctx.beginPath();
          ctx.arc(x, y, 0.62, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ad7a37';
        ctx.fillRect(fold - 1.5, y - 0.4, 3, 0.8);
        ctx.fillStyle = '#fce3ac';
        ctx.fillRect(fold - 1.5, y - 0.3, 3, 0.3);
      }
    },
  },
  (n, ratio) => [box(0, 0, 0.615, 1), ...group(n, ratio, box(0.665, 0, 0.335, 1))],
  '#ded0b6',
  '#977657',
  4,
);

export const cinema = highlight(
  {
    name: 'Cinema',
    note: 'A widescreen still between two film reels.',
    decorationLabel: 'Film perforations',
    frame: (w, h) => metrics(w, h, 0.012),
    drawFrame: (ctx, frame) => flatFrame(ctx, frame, '#1a191b'),
    drawBackground(ctx, scene) {
      if (!scene.settings.decorations) return;
      scaleArtwork(ctx, scene);
      ctx.fillStyle = contrastInk(scene.settings.background, '#272535', '#f0d8ab');
      for (const y of [1.1, 97.3])
        for (let i = 0; i < 26; i++) {
          ctx.beginPath();
          ctx.roundRect(1.02 + 3.84 * i, y, 1.95, 1.6, 0.35);
          ctx.fill();
        }
    },
  },
  (n, ratio) => {
    const band = n < 12 ? 0.215 : 0.26;
    const top = n === 1 ? 0 : Math.ceil(n / 2);
    const y = top ? band : 0;
    return [
      box(0, y, 1, 1 - y - band),
      ...group(top, ratio, box(0, 0, 1, band), 1.45),
      ...group(n - top, ratio, box(0, 1 - band, 1, band), 1.45),
    ];
  },
  '#272535',
  '#d7b27e',
  7,
  0.04,
);

const inks = ['#275e68', '#e5ad49', '#c5644e', '#719c87'];
export const corner = highlight(
  {
    name: 'Corner',
    note: 'A bold corner print with a wraparound gallery.',
    decorationLabel: 'Color shadows',
    frame: (w, h) => metrics(w, h, 0.028),
    drawFrame(ctx, frame) {
      if (frame.settings.decorations) {
        ctx.save();
        ctx.translate(frame.metrics.border * 0.62, frame.metrics.border * 0.62);
        flatFrame(ctx, frame, inks[frame.index % inks.length]);
        ctx.restore();
      }
      flatFrame(ctx, frame);
    },
  },
  (n, ratio) => {
    const side = n === 1 ? 0 : Math.max(1, Math.round((n * 0.72) / (ratio + 0.72)));
    const d = n < 9 ? 0.29 : 0.35;
    return [
      box(0, 0, side ? 1 - d : 1, 1 - d),
      ...group(side, ratio, box(1 - d, 0, d, 1 - d)),
      ...group(n - side, ratio, box(0, 1 - d, 1, d)),
    ];
  },
  '#e0ede6',
  '#407e80',
  6,
);
