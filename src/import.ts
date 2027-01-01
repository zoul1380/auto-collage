import type { Photo } from './collage';
import { loadVideo } from './video';
import { LIMITS } from './limits';
export async function isHeic(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 128).arrayBuffer());
  const text = new TextDecoder('ascii').decode(bytes);
  return text.slice(4, 8) === 'ftyp' && /heic|heix|hevc|hevx|mif1|msf1/.test(text.slice(8));
}
export function convertHeic(file: File, signal: AbortSignal): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./heic.worker.ts', import.meta.url), { type: 'module' });
    const cleanup = () => {
      clearTimeout(timer);
      worker.terminate();
      signal.removeEventListener('abort', abort);
    };
    const abort = () => {
      cleanup();
      reject(new DOMException('Import cancelled', 'AbortError'));
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('HEIC conversion timed out. Try a smaller photo.'));
    }, 90000);
    worker.onmessage = async (event: MessageEvent<{ bitmap?: ImageBitmap; error?: string }>) => {
      const bitmap = event.data.bitmap;
      if (!bitmap) {
        cleanup();
        reject(new Error(event.data.error ?? 'HEIC conversion failed.'));
        return;
      }
      const canvas = document.createElement('canvas');
      try {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('HEIC conversion is unavailable.');
        ctx.drawImage(bitmap, 0, 0);
        const blob = await new Promise<Blob>((done, fail) =>
          canvas.toBlob(
            (value) => (value ? done(value) : fail(new Error('HEIC encoding failed.'))),
            'image/jpeg',
            0.95,
          ),
        );
        if (!signal.aborted) resolve(blob);
      } catch (error) {
        reject(error);
      } finally {
        bitmap.close();
        canvas.width = 0;
        canvas.height = 0;
        cleanup();
      }
    };
    worker.onerror = () => {
      cleanup();
      reject(new Error('Could not load the local HEIC decoder.'));
    };
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
    else worker.postMessage(file);
  });
}
export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('This file could not be decoded.'));
    image.src = url;
  });
}
export async function importPhoto(
  file: File,
  signal: AbortSignal,
): Promise<{ photo: Photo; image: HTMLImageElement | HTMLVideoElement }> {
  if (file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(file.name)) {
    if (file.size > 100 * 1024 * 1024) throw new Error('Maximum video size is 100 MB.');
    const url = URL.createObjectURL(file);
    try {
      const image = await loadVideo(url, signal);
      const { videoWidth: width, videoHeight: height } = image;
      if (!width || !height || width * height > LIMITS.imagePixels)
        throw new Error('Invalid video dimensions or over 60 megapixels.');
      const thumbnail = document.createElement('canvas');
      thumbnail.width = 180;
      thumbnail.height = 180;
      const ctx = thumbnail.getContext('2d');
      if (!ctx) throw new Error('Video preview unavailable.');
      const scale = 180 / Math.min(width, height);
      ctx.drawImage(
        image,
        (180 - width * scale) / 2,
        (180 - height * scale) / 2,
        width * scale,
        height * scale,
      );
      return {
        image,
        photo: {
          id: crypto.randomUUID(),
          name: file.name,
          url,
          width,
          height,
          poster: thumbnail.toDataURL('image/jpeg'),
        },
      };
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
  }
  if (file.size > LIMITS.fileBytes) throw new Error('Maximum file size is 20 MB.');
  if (!file.size) throw new Error('This file is empty.');
  const heic = await isHeic(file);
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = head[0] === 255 && head[1] === 216;
  const png = head[0] === 137 && head[1] === 80 && head[2] === 78 && head[3] === 71;
  const webp =
    new TextDecoder().decode(head.slice(0, 4)) === 'RIFF' &&
    new TextDecoder().decode(head.slice(8, 12)) === 'WEBP';
  if (!heic && !jpeg && !png && !webp) throw new Error('Choose a JPEG, PNG, WebP, or HEIC photo.');
  let url = URL.createObjectURL(file);
  let image: HTMLImageElement;
  try {
    try {
      image = await loadImage(url);
    } catch (error) {
      if (!heic) throw error;
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(await convertHeic(file, signal));
      image = await loadImage(url);
    }
    if (signal.aborted) throw new DOMException('Import cancelled', 'AbortError');
    if (image.naturalWidth * image.naturalHeight > LIMITS.imagePixels)
      throw new Error('Maximum image size is 60 megapixels.');
    return {
      photo: {
        id: crypto.randomUUID(),
        name: file.name,
        url,
        width: image.naturalWidth,
        height: image.naturalHeight,
      },
      image,
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}
