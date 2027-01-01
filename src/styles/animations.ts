import type { CollageStyle } from './types';
import { grid } from './grid';
import { scrapbook } from './scrapbook';
import { instant } from './instant';
import { filmstrip } from './filmstrip';
import { mosaic } from './mosaic';
import { bubbles, arches } from './curved';
import { photoLine } from './photoLine';
import { stamps } from './stamps';
import { masonry } from './masonry';
import { magazine } from './magazine';
import { spotlight } from './spotlight';

export const loopSeconds = 6;

function animated(
  base: CollageStyle,
  name: string,
  note: string,
  motion: NonNullable<CollageStyle['motion']>,
): CollageStyle {
  return { ...base, name, note, motion };
}

// Each frame gets a phase offset. Translations are fractions of its own dimensions.
export const animations = {
  drift: animated(scrapbook, 'Drift', 'Paper frames float in a gentle circle.', (t) => ({
    x: 0.035 * Math.cos(t),
    y: 0.035 * Math.sin(t),
  })),
  breathe: animated(grid, 'Breathe', 'A slow, synchronized zoom inside each frame.', (_, time) => ({
    zoom: 1.09 - 0.09 * Math.cos(time),
  })),
  swing: animated(photoLine, 'Swing', 'Prints sway on the line.', (t) => ({
    angle: 0.095 * Math.sin(t),
    x: -0.045 * Math.sin(t),
  })),
  ripple: animated(bubbles, 'Ripple', 'A pulse travels through the circles.', (t) => ({
    scale: 0.91 + 0.09 * Math.cos(t),
  })),
  slide: animated(
    filmstrip,
    'Slide',
    'Film frames glide sideways in alternating directions.',
    (_, time, index) => ({
      x: 0.055 * Math.sin(time) * (index % 2 ? -1 : 1),
    }),
  ),
  rise: animated(arches, 'Rise', 'Arches rise and settle in sequence.', (t) => ({
    y: -0.07 * Math.sin(t),
    opacity: 0.85 + 0.15 * Math.cos(t),
  })),
  dissolve: animated(mosaic, 'Dissolve', 'Tiles fade in and out across the paper.', (t) => ({
    opacity: 0.55 + 0.45 * Math.cos(t),
  })),
  flutter: animated(instant, 'Flutter', 'Instant prints tilt and lift in the breeze.', (t) => ({
    angle: 0.12 * Math.sin(t),
    y: 0.045 * Math.cos(2 * t),
  })),
  flip: animated(stamps, 'Flip', 'Stamps turn edge-on and open again.', (t) => ({
    width: 0.52 + 0.48 * Math.cos(2 * t),
  })),
  cascade: animated(masonry, 'Cascade', 'A wave rolls down the columns.', (t) => ({
    y: 0.06 * Math.sin(t),
    scale: 0.96 + 0.04 * Math.cos(t),
  })),
  panorama: animated(
    magazine,
    'Panorama',
    'A horizontal camera sweep across the page.',
    (_, time) => ({
      zoom: 1.18,
      pan: 0.08 * Math.sin(time),
    }),
  ),
  pulse: animated(
    spotlight,
    'Pulse',
    'The central image pulses as the smaller frames recede.',
    (_, time, index) => ({
      scale: 0.95 + 0.05 * Math.cos(time) * (index === 0 ? 1 : -1),
      zoom: index === 0 ? 1.12 - 0.12 * Math.cos(time) : 1,
    }),
  ),
};
