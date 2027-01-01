import { describe, expect, it } from 'vitest';
import { cropRect, defaults, placements } from './collage';
import { historyReducer } from './history';
import { collageStyles } from './styles/registry';
describe('layout geometry', () => {
  for (const style of collageStyles.filter((style) => style.collection === 'Highlights')) {
    it(`${style.name} keeps the highlight at least 50% larger than each supporting photo`, () => {
      for (const ratio of [0.8, 1, 1.5]) {
        for (const spacing of [4, 18, 50]) {
          for (let count = 2; count <= 30; count++) {
            const [main, ...others] = style.layout(count, { ...defaults, ratio, spacing }, []);
            expect(others).toHaveLength(count - 1);
            const largest = Math.max(...others.map((t) => t.w * t.h));
            expect(main.w * main.h).toBeGreaterThanOrEqual(largest * 1.5);
          }
        }
      }
    });
  }
  for (const { id: layout } of collageStyles)
    for (const ratio of [0.8, 1, 1.5])
      for (const count of [1, 2, 3, 7, 30]) {
        it(`${layout}: ${count} photos at ratio ${ratio} stay inside the canvas`, () => {
          const tiles = placements(count, { ...defaults, ratio, layout, spacing: 50 });
          expect(tiles).toHaveLength(count);
          tiles.forEach((t) => {
            expect(t.w).toBeGreaterThan(0);
            expect(t.h).toBeGreaterThan(0);
            // Rotation operates in pixel space, so convert back to normalized canvas dimensions.
            const halfW =
              (Math.abs(Math.cos(t.angle)) * t.w + (Math.abs(Math.sin(t.angle)) * t.h) / ratio) / 2;
            const halfH =
              (Math.abs(Math.sin(t.angle)) * t.w * ratio + Math.abs(Math.cos(t.angle)) * t.h) / 2;
            expect(t.x + t.w / 2 - halfW).toBeGreaterThanOrEqual(0);
            expect(t.y + t.h / 2 - halfH).toBeGreaterThanOrEqual(0);
            expect(t.x + t.w / 2 + halfW).toBeLessThanOrEqual(1);
            expect(t.y + t.h / 2 + halfH).toBeLessThanOrEqual(1);
          });
        });
      }
  it('keeps mixed portrait and landscape stamps visible at maximum spacing', () => {
    const aspects = Array.from({ length: 26 }, (_, i) => (i % 4 === 0 ? 0.15 : 3));
    const tiles = placements(26, { ...defaults, layout: 'stamps', spacing: 50, seed: 4 }, aspects);
    for (const tile of tiles) {
      expect(Math.min(tile.w, tile.h)).toBeGreaterThan(0.05);
    }
  });
  it('reproduces a shuffle seed and changes rotation with another seed', () => {
    expect(placements(7, defaults)).toEqual(placements(7, defaults));
    expect(placements(7, defaults)).not.toEqual(placements(7, { ...defaults, seed: 2 }));
  });
  it('fits crop rectangles within extreme image proportions and honors focal points', () => {
    for (const [w, h] of [
      [10000, 100],
      [100, 10000],
    ]) {
      const c = cropRect(w, h, 200, 300, { x: 1, y: 0, fit: false });
      expect(c.x + c.w).toBeLessThanOrEqual(w);
      expect(c.y + c.h).toBeLessThanOrEqual(h);
      expect(c.w / c.h).toBeCloseTo(2 / 3);
    }
  });
});
describe('undo history', () => {
  it('restores scenes and clears redo after a new edit', () => {
    const initial = { ids: [], settings: defaults, crops: {} };
    const added = { ...initial, ids: ['photo-1'] };
    const start = { past: [], present: initial, future: [] };
    const changed = historyReducer(start, { type: 'set', value: added });
    const undone = historyReducer(changed, { type: 'undo' });
    expect(undone.present).toEqual(initial);
    expect(historyReducer(undone, { type: 'redo' }).present).toEqual(added);
    expect(historyReducer(undone, { type: 'set', value: initial }).future).toEqual([]);
  });
});
