import { contrastInk, flatFrame, metrics, printLayout } from './shared';
import type { CollageStyle } from './types';

export const gallery: CollageStyle = {
  name: 'Gallery',
  note: 'Walnut frames and linen mats on a gallery wall.',
  canRemix: true,
  decorationLabel: 'Brass picture hangers',
  thumbnail: {
    frame: '#845c40',
    image: '#f8eddc',
    border: 1.6,
    bottom: 1.6,
    tiles: [
      { x: 0.04, y: 0.22, w: 0.5, h: 0.66, angle: 0 },
      { x: 0.61, y: 0.32, w: 0.35, h: 0.45, angle: 0 },
    ],
    detail: { path: 'M5 8 L14 2 L23 8 M31 12 L38 6 L44 12 M7 19 H21 M33 20 H42', color: '#977757' },
  },
  layout(count, settings, aspects) {
    return printLayout(count, settings, aspects).map((tile) => ({
      ...tile,
      x: tile.x + tile.w * 0.025,
      y: tile.y + tile.h * 0.15,
      w: tile.w * 0.95,
      h: tile.h * 0.85,
      angle: 0,
    }));
  },
  frame: (w, h) => metrics(w, h, 0.11),
  drawFrame(ctx, frame) {
    const { width, height, metrics, settings } = frame;
    const x = width / 2,
      y = height / 2,
      unit = metrics.border;
    if (settings.decorations) {
      ctx.lineWidth = unit * 0.04;
      ctx.strokeStyle = contrastInk(settings.background);
      ctx.beginPath();
      ctx.moveTo(-x * 0.64, -y);
      ctx.lineTo(0, -height * 0.635);
      ctx.lineTo(x * 0.64, -y);
      ctx.stroke();
      ctx.fillStyle = '#bd9052';
      ctx.beginPath();
      ctx.arc(0, -height * 0.635, unit * 0.105, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.shadowColor = '#35251855';
    ctx.shadowBlur = unit * 0.45;
    ctx.shadowOffsetY = unit * 0.23;
    flatFrame(ctx, frame, '#503729');
    ctx.shadowColor = 'transparent';
    const layers: [number, string][] = [
      [0.06, '#af8156'],
      [0.12, '#865735'],
      [0.29, '#583a28'],
      [0.35, '#ddbd81'],
      [0.4, '#fbf6e9'],
      [0.96, '#d6c6b1'],
    ];
    for (const [depth, color] of layers) {
      const inset = depth * unit;
      ctx.fillStyle = color;
      ctx.fillRect(-x + inset, -y + inset, width - 2 * inset, height - 2 * inset);
    }
  },
};
