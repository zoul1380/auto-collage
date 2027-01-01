import type { Settings, Crop, Editor, Photo, Layout } from './model';
import { loopSeconds } from './styles/animations';
import { collectionFor, getStyle } from './styles/registry';
export type { Settings, Crop, Editor, Photo, Layout, Tile } from './model';
export { random } from './styles/shared';
export const defaults: Settings = {
  layout: 'scrapbook',
  ratio: 1,
  background: '#f2e9d8',
  spacing: 18,
  decorations: true,
  seed: 1,
};
export function placements(count: number, settings: Settings, aspects: number[] = []) {
  return getStyle(settings.layout).layout(count, settings, aspects);
}
export function frameMetrics(w: number, h: number, layout: Layout) {
  return getStyle(layout).frame(w, h);
}
export function zoomLevel(crop: Crop) {
  return Math.max(1, Math.min(4, crop.zoom ?? 1));
}
export function cropRect(sw: number, sh: number, dw: number, dh: number, crop: Crop) {
  const aspect = dw / dh,
    w = Math.min(sw, sh * aspect) / zoomLevel(crop),
    h = w / aspect;
  return { x: (sw - w) * crop.x, y: (sh - h) * crop.y, w, h };
}
export function imageScale(sw: number, sh: number, dw: number, dh: number, crop: Crop) {
  return (crop.fit ? Math.min(dw / sw, dh / sh) : Math.max(dw / sw, dh / sh)) * zoomLevel(crop);
}
export function panCrop(
  sw: number,
  sh: number,
  dw: number,
  dh: number,
  crop: Crop,
  dx: number,
  dy: number,
): Crop {
  const scale = imageScale(sw, sh, dw, dh, crop),
    freeX = dw - sw * scale,
    freeY = dh - sh * scale;
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  return {
    ...crop,
    x: Math.abs(freeX) < 0.001 ? crop.x : clamp(crop.x + dx / freeX),
    y: Math.abs(freeY) < 0.001 ? crop.y : clamp(crop.y + dy / freeY),
  };
}
export function reorderPhotos(ids: string[], source: string, target: string): string[] {
  const from = ids.indexOf(source),
    to = ids.indexOf(target);
  if (from < 0 || to < 0 || from === to) return ids;
  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, source);
  return next;
}

export function highlightedPhoto({ settings, ids, highlightId }: Editor) {
  if (collectionFor(settings.layout) !== 'Highlights') return undefined;
  return highlightId && ids.includes(highlightId) ? highlightId : ids[0];
}

// Highlight layouts reserve the first frame. Keep the tray order and crop IDs intact.
export function framePhotos(photos: Photo[], editor: Editor) {
  const id = highlightedPhoto(editor);
  if (!id || photos[0]?.id === id) return photos;
  const highlight = photos.find((photo) => photo.id === id);
  return highlight ? [highlight, ...photos.filter((photo) => photo.id !== id)] : photos;
}

/** All styles use the same image transform, clipping, zoom, and export pipeline. */
export function render(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  ordered: Photo[],
  editor: Editor,
  images: Map<string, CanvasImageSource>,
  edge: number,
  seconds?: number,
) {
  const photos = framePhotos(ordered, editor);
  const { settings } = editor,
    style = getStyle(settings.layout);
  const width = Math.round(settings.ratio >= 1 ? edge : edge * settings.ratio);
  const height = Math.round(settings.ratio >= 1 ? edge / settings.ratio : edge);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas rendering is unavailable.');
  const W = canvas.width,
    H = canvas.height;
  ctx.fillStyle = settings.background;
  ctx.fillRect(0, 0, W, H);
  const tiles = placements(
    photos.length,
    settings,
    photos.map((photo) => photo.width / photo.height),
  );
  ctx.save();
  style.drawBackground?.(ctx, { width: W, height: H, edge, settings, tiles });
  ctx.restore();
  photos.forEach((photo, index) => {
    const image = images.get(photo.id);
    if (!image) return;
    const tile = tiles[index],
      w = tile.w * W,
      h = tile.h * H,
      metrics = style.frame(w, h);
    const frame = { width: w, height: h, edge, index, settings, metrics };
    ctx.save();
    ctx.translate((tile.x + tile.w / 2) * W, (tile.y + tile.h / 2) * H);
    const time = ((seconds ?? 0) / loopSeconds) * 2 * Math.PI;
    const motion =
      seconds === undefined ? undefined : style.motion?.(time - index * 0.65, time, index);
    if (motion) {
      ctx.globalAlpha = motion.opacity ?? 1;
      ctx.translate(w * (motion.x ?? 0), h * (motion.y ?? 0));
      ctx.scale((motion.scale ?? 1) * (motion.width ?? 1), motion.scale ?? 1);
    }
    ctx.rotate(tile.angle + (motion?.angle ?? 0));
    ctx.save();
    style.drawFrame(ctx, frame);
    ctx.restore();
    const dx = -w / 2 + metrics.border,
      dy = -h / 2 + metrics.border;
    const crop = editor.crops[photo.id] ?? { x: 0.5, y: 0.5, fit: false };
    const scale = imageScale(photo.width, photo.height, metrics.width, metrics.height, crop);
    ctx.save();
    ctx.translate(dx + metrics.width / 2, dy + metrics.height / 2);
    if (style.shape) {
      ctx.clip(new Path2D(style.shape.path(metrics.width, metrics.height)));
    } else {
      ctx.beginPath();
      ctx.rect(-metrics.width / 2, -metrics.height / 2, metrics.width, metrics.height);
      ctx.clip();
    }
    if (motion?.zoom) {
      ctx.translate(metrics.width * (motion.pan ?? 0), 0);
      ctx.scale(motion.zoom, motion.zoom);
    }
    ctx.drawImage(
      image,
      -metrics.width / 2 + (metrics.width - photo.width * scale) * crop.x,
      -metrics.height / 2 + (metrics.height - photo.height * scale) * crop.y,
      photo.width * scale,
      photo.height * scale,
    );
    ctx.restore();
    if (settings.decorations) {
      ctx.save();
      style.drawDecorations?.(ctx, frame);
      ctx.restore();
    }
    ctx.restore();
  });
}
