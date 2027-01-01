import { render } from './collage';
import type { Editor, Photo } from './collage';
import type { ExportJob } from './export.worker';
/** Export off the main thread when supported. Preview and export share one renderer. */
export async function exportCollage(
  photos: Photo[],
  editor: Editor,
  images: Map<string, HTMLImageElement | HTMLVideoElement>,
  edge: number,
  format: string,
): Promise<Blob> {
  if (
    typeof OffscreenCanvas !== 'undefined' &&
    typeof createImageBitmap !== 'undefined' &&
    typeof Worker !== 'undefined'
  ) {
    const bitmaps: ImageBitmap[] = [];
    try {
      // Sequential cloning bounds transient decoded memory on mobile devices.
      for (const photo of photos) {
        const image = images.get(photo.id);
        if (!image) throw new Error('A photo is unavailable. Re-import it.');
        bitmaps.push(await createImageBitmap(image));
      }
      return await new Promise<Blob>((resolve, reject) => {
        const worker = new Worker(new URL('./export.worker.ts', import.meta.url), {
          type: 'module',
        });
        const timeout = setTimeout(() => {
          worker.terminate();
          reject(new Error('Export timed out. Try 2048 px.'));
        }, 120000);
        const finish = () => {
          clearTimeout(timeout);
          worker.terminate();
        };
        worker.onerror = () => {
          finish();
          reject(new Error('Background export failed. Try a smaller size or another browser.'));
        };
        worker.onmessage = (event: MessageEvent<{ blob?: Blob; error?: string }>) => {
          finish();
          if (event.data.blob) resolve(event.data.blob);
          else reject(new Error(event.data.error ?? 'Export failed. Try 2048 px.'));
        };
        const job: ExportJob = { photos, editor, bitmaps, edge, format };
        worker.postMessage(job, bitmaps);
      });
    } finally {
      bitmaps.forEach((bitmap) => bitmap.close());
    }
  }
  const canvas = document.createElement('canvas');
  try {
    // Yield before allocating the output so the UI can show the exporting state.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    render(canvas, photos, editor, images, edge);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Try a smaller export size.'))),
        format,
        0.94,
      ),
    );
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
