import { render } from './collage';
import type { Editor, Photo } from './collage';
export interface ExportJob {
  photos: Photo[];
  editor: Editor;
  bitmaps: ImageBitmap[];
  edge: number;
  format: string;
}
self.onmessage = async (event: MessageEvent<ExportJob>) => {
  const { photos, editor, bitmaps, edge, format } = event.data;
  try {
    const canvas = new OffscreenCanvas(1, 1);
    render(canvas, photos, editor, new Map(photos.map((p, i) => [p.id, bitmaps[i]])), edge);
    const blob = await canvas.convertToBlob({ type: format, quality: 0.94 });
    canvas.width = 0;
    canvas.height = 0;
    self.postMessage({ blob });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Export failed.' });
  } finally {
    bitmaps.forEach((bitmap) => bitmap.close());
  }
};
