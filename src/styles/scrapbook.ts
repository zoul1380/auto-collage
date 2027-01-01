import type { CollageStyle } from './types';
import { balancedRows, metrics, paperFrame, paperTexture, paperThumbnail, tape } from './shared';
export const scrapbook: CollageStyle = {
  canRemix: true,
  name: 'Scrapbook',
  note: 'A little perfectly imperfect',
  decorationLabel: 'Tape & finishing touches',
  thumbnail: paperThumbnail,
  layout: balancedRows,
  frame: (w, h) => metrics(w, h, 0.045),
  drawBackground: paperTexture,
  drawFrame: paperFrame,
  drawDecorations: tape,
};
