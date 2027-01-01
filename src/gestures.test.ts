import { describe, expect, it } from 'vitest';
import { panCrop, reorderPhotos, cropRect, imageScale, zoomLevel } from './collage';
import { historyReducer } from './history';
import { defaults } from './collage';
describe('photo movement', () => {
  it('retains every photo when imports finish before intermediate renders', () => {
    const initial = {
      past: [],
      present: { ids: [] as string[], crops: {}, settings: defaults },
      future: [],
    };
    const state = ['a', 'b', 'c'].reduce(
      (history, id) => historyReducer(history, { type: 'add-photo', id }),
      initial as Parameters<typeof historyReducer>[0],
    );
    expect(state.present.ids).toEqual(['a', 'b', 'c']);
  });
  it('zooms about the focal point and keeps panning within the enlarged image', () => {
    const crop = { x: 0.25, y: 0.75, fit: false, zoom: 2 };
    expect(cropRect(400, 400, 200, 200, crop)).toEqual({ x: 50, y: 150, w: 200, h: 200 });
    expect(imageScale(400, 400, 200, 200, crop)).toBe(1);
    expect(panCrop(400, 400, 200, 200, crop, 25, -25)).toEqual({ ...crop, x: 0.125, y: 0.875 });
    expect(zoomLevel({ ...crop, zoom: 10 })).toBe(4);
    expect(zoomLevel({ ...crop, zoom: 0.1 })).toBe(1);
  });
  it('reorders by insertion and rejects stale photo ids', () => {
    const ids = ['a', 'b', 'c'];
    expect(reorderPhotos(ids, 'a', 'c')).toEqual(['b', 'c', 'a']);
    expect(reorderPhotos(ids, 'c', 'a')).toEqual(['c', 'a', 'b']);
    expect(reorderPhotos(ids, 'missing', 'b')).toBe(ids);
    expect(ids).toEqual(['a', 'b', 'c']);
  });
  it('moves a cropped image with the pointer and never reveals an empty edge', () => {
    const crop = { x: 0.5, y: 0.5, fit: false };
    expect(panCrop(1200, 300, 200, 200, crop, 50, 50)).toEqual({ ...crop, x: 0.5 - 50 / 600 });
    expect(panCrop(1200, 300, 200, 200, crop, 10000, 0).x).toBe(0);
    expect(panCrop(1200, 300, 200, 200, crop, -10000, 0).x).toBe(1);
    expect(panCrop(200, 200, 200, 200, crop, 100, 100)).toEqual(crop);
  });
  it('positions a fitted image within its available whitespace', () => {
    expect(panCrop(400, 200, 200, 200, { x: 0.5, y: 0.5, fit: true }, 100, 25)).toEqual({
      x: 0.5,
      y: 0.75,
      fit: true,
    });
  });
});
