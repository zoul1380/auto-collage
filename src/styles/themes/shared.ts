import { random } from '../shared';
import type { CollageStyle, DrawingContext, SceneContext } from '../types';

// Reserve illustrated margins and let the layout compose for the remaining aspect ratio.
export function insetLayout(
  layout: CollageStyle['layout'],
  side: number,
  top = side,
  bottom = top,
): CollageStyle['layout'] {
  return (count, settings, aspects) => {
    const width = 1 - side * 2,
      height = 1 - top - bottom;
    const ratio = (settings.ratio * width) / height;
    return layout(count, { ...settings, ratio }, aspects).map((tile) => ({
      ...tile,
      x: side + tile.x * width,
      y: top + tile.y * height,
      w: tile.w * width,
      h: tile.h * height,
    }));
  };
}

// Draw background illustrations in a 100 × 100 view over the chosen paper.
export function tint(ctx: DrawingContext, scene: SceneContext, color: string) {
  ctx.scale(scene.width / 100, scene.height / 100);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 100, 100);
}

export function scatter(
  ctx: DrawingContext,
  seed: number,
  count: number,
  draw: (index: number) => void,
) {
  const rng = random(seed);
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.translate(100 * rng(), 100 * rng());
    ctx.rotate(Math.PI * 2 * rng());
    const size = 0.4 + 0.8 * rng();
    ctx.scale(size, size);
    draw(i);
    ctx.restore();
  }
}
