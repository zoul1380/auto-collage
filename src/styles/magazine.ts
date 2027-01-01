import type { CollageStyle } from './types';
import { gridLayout, metrics, flatFrame, contrastInk } from './shared';
export const magazine: CollageStyle = {
  canRemix: false,
  name: 'Magazine',
  note: 'One standout moment. An editorial finish.',
  decorationLabel: 'Editorial accents',
  thumbnail: {
    frame: '#fffdf3',
    image: '#9aa992',
    border: 1,
    bottom: 1,
    tiles: [
      { x: 0.08, y: 0.12, w: 0.84, h: 0.46, angle: 0 },
      { x: 0.08, y: 0.65, w: 0.39, h: 0.28, angle: 0 },
      { x: 0.53, y: 0.65, w: 0.39, h: 0.28, angle: 0 },
    ],
  },
  layout(count, settings, aspects) {
    if (!count) return [];
    const gap = settings.spacing / 1000;
    const heroHeight = count === 1 ? 0.74 : count > 9 ? 0.36 : 0.43;
    const hero = { x: 0.065 + gap / 2, y: 0.17, w: 0.87 - gap, h: heroHeight - gap, angle: 0 };
    if (count === 1) return [hero];
    const top = 0.17 + heroHeight + 0.015,
      height = 0.94 - top;
    const rest = gridLayout(
      count - 1,
      { ...settings, ratio: (settings.ratio * 0.87) / height, spacing: 0 },
      aspects.slice(1),
      0,
    ).map((tile) => ({
      x: 0.065 + tile.x * 0.87 + gap / 2,
      y: top + tile.y * height + gap / 2,
      w: Math.max(0.001, tile.w * 0.87 - gap),
      h: Math.max(0.001, tile.h * height - gap),
      angle: 0,
    }));
    return [hero, ...rest];
  },
  frame: (w, h) => metrics(w, h, 0.018),
  drawFrame: flatFrame,
  drawBackground(ctx, scene) {
    ctx.fillStyle = contrastInk(scene.settings.background);
    ctx.font = `500 ${scene.edge * 0.027}px Georgia, serif`;
    ctx.fillText(
      'COLLECTED MOMENTS',
      scene.width * 0.065,
      scene.height * 0.092,
      scene.width * 0.87,
    );
    if (scene.settings.decorations) {
      ctx.strokeStyle = contrastInk(scene.settings.background);
      ctx.lineWidth = scene.edge * 0.001;
      ctx.beginPath();
      ctx.moveTo(scene.width * 0.065, scene.height * 0.12);
      ctx.lineTo(scene.width * 0.935, scene.height * 0.12);
      ctx.stroke();
    }
  },
};
