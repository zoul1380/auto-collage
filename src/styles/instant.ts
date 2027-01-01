import type { CollageStyle } from './types';
import { balancedRows, metrics, paperFrame, paperTexture, paperThumbnail, tape } from './shared';
export const instant: CollageStyle = {
  canRemix: true,
  name: 'Instant',
  note: 'Memories, framed in white',
  decorationLabel: 'Tape & finishing touches',
  thumbnail: { ...paperThumbnail, bottom: 7 },
  layout: balancedRows,
  frame: (w, h) => metrics(w, h, 0.045, 4),
  drawBackground: paperTexture,
  drawFrame: paperFrame,
  drawDecorations: tape,
};
