import type { Tile } from '../model';
import { flatFrame, metrics, paperTexture, random } from './shared';
import type { CollageStyle } from './types';

export function printRows(aspect: number): CollageStyle['layout'] {
  return (count, { ratio, spacing }) => {
    const rows = Math.min(count, Math.round(Math.sqrt((count * aspect) / ratio)));
    const gap = spacing / 1000;
    const tiles: Tile[] = [];
    for (let row = 0; row < rows; row++) {
      const length = Math.ceil((count - tiles.length) / (rows - row));
      const width = 0.94 / length,
        height = 0.94 / rows;
      for (let col = 0; col < length; col++) {
        tiles.push({
          x: 0.03 + col * width + gap / 2,
          y: 0.03 + row * height + gap / 2,
          w: width - gap,
          h: height - gap,
          angle: 0,
        });
      }
    }
    return tiles;
  };
}

export const tickets: CollageStyle = {
  name: 'Tickets',
  note: 'Numbered ticket stubs with a tear-off edge.',
  canRemix: false,
  decorationLabel: 'Barcodes and numbers',
  thumbnail: {
    frame: '#de9b68',
    image: '#fff2dd',
    border: 2,
    bottom: 8,
    tiles: [{ x: 0.07, y: 0.11, w: 0.86, h: 0.78, angle: 0 }],
    detail: { path: 'M3 26 H45 M7 29 H17 M28 29 H40', color: '#714736', dash: '2 1' },
  },
  layout: printRows(1.55),
  frame: (w, h) => metrics(w, h, 0.052, 4.5),
  drawBackground: paperTexture,
  drawFrame(ctx, { width, height, metrics, index }) {
    const x = width / 2,
      y = height / 2,
      unit = metrics.border;
    const tear = y - metrics.bottom + unit;
    ctx.fillStyle = ['#f2bc82', '#9fc6c3', '#edac98', '#d1cb99'][index % 4];
    ctx.beginPath();
    ctx.moveTo(-x, -y);
    ctx.lineTo(x, -y);
    ctx.arc(x, tear, unit * 0.87, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(x, y);
    ctx.lineTo(-x, y);
    ctx.arc(-x, tear, unit * 0.87, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
    ctx.shadowColor = '#39281c38';
    ctx.shadowBlur = unit * 0.38;
    ctx.shadowOffsetY = unit * 0.19;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#534231';
    ctx.lineWidth = unit * 0.08;
    ctx.setLineDash([unit * 0.46, unit * 0.33]);
    ctx.beginPath();
    ctx.moveTo(-x + unit, tear);
    ctx.lineTo(x - unit, tear);
    ctx.stroke();
  },
  drawDecorations(ctx, { index, width, height, metrics }) {
    const unit = metrics.border;
    const rng = random(1024 + index);
    ctx.translate(-width / 2 + unit, height / 2 - unit * 1.7);
    ctx.fillStyle = '#3e362d';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${unit * 1.6}px monospace`;
    ctx.fillText(`No. ${String(index + 1).padStart(2, '0')}`, 0, 0);
    for (let x = metrics.width * 0.55; x < metrics.width - unit * 0.3;) {
      const bar = (0.06 + rng() * 0.22) * unit;
      ctx.fillRect(x, -unit * 0.92, bar, unit * 1.84);
      x += bar + unit * 0.14;
    }
  },
};

export const quilt: CollageStyle = {
  name: 'Quilt',
  note: 'Gingham patches sewn with cream thread.',
  canRemix: false,
  decorationLabel: 'Blanket stitching',
  thumbnail: {
    background: '#d9ae9c',
    frame: '#dcac95',
    image: '#ffefe0',
    border: 2,
    bottom: 2,
    tiles: [
      { x: 0, y: 0, w: 0.5, h: 0.5, angle: 0 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5, angle: 0 },
      { x: 0, y: 0.5, w: 0.5, h: 0.5, angle: 0 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5, angle: 0 },
    ],
    detail: { path: 'M24 0 V36 M0 18 H48', color: '#fffdf6', dash: '2 1' },
  },
  layout: printRows(1),
  frame: (w, h) => metrics(w, h, 0.09),
  drawFrame(ctx, frame) {
    const { width, height, metrics, index } = frame;
    const colors = ['#bb6254', '#517f76', '#ce9645', '#6c829a', '#9f5864'];
    flatFrame(ctx, frame, colors[index % colors.length]);
    ctx.translate(-width / 2, -height / 2);
    ctx.fillStyle = '#fffae854';
    const step = metrics.border * 0.52;
    for (let x = 0; x < width; x += 2 * step) {
      ctx.fillRect(x, 0, Math.min(step, width - x), height);
    }
    for (let y = 0; y < height; y += 2 * step) {
      ctx.fillRect(0, y, width, Math.min(step, height - y));
    }
    ctx.fillStyle = '#fdf5df';
    const inset = metrics.border * 0.84;
    ctx.fillRect(inset, inset, width - 2 * inset, height - 2 * inset);
  },
  drawDecorations(ctx, { width, height, metrics }) {
    const unit = metrics.border;
    const inset = unit * 0.4;
    ctx.strokeStyle = '#fffbe9';
    ctx.lineWidth = unit * 0.11;
    ctx.lineCap = 'round';
    ctx.setLineDash([unit * 0.5, unit * 0.42]);
    ctx.strokeRect(-width / 2 + inset, -height / 2 + inset, width - inset * 2, height - inset * 2);
  },
};
