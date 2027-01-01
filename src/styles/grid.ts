import type { CollageStyle } from './types';
import { gridLayout, flatFrame, metrics } from './shared';
export const grid: CollageStyle = {
  canRemix: false,
  name: 'Grid',
  note: 'Clean lines. All your moments.',
  decorationLabel: null,
  thumbnail: {
    frame: '#b7c4a8',
    image: '#b7c4a8',
    border: 0,
    bottom: 0,
    tiles: [
      { x: 0.05, y: 0.08, w: 0.42, h: 0.84, angle: 0 },
      { x: 0.53, y: 0.08, w: 0.42, h: 0.84, angle: 0 },
    ],
  },
  layout: gridLayout,
  frame: (w, h) => metrics(w, h),
  drawFrame: flatFrame,
};
