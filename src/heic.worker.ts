import { LIMITS } from './limits';
self.onmessage = async (event: MessageEvent<File>) => {
  try {
    // Keep the LGPL decoder replaceable, self-hosted, and absent from the initial app bundle.
    const moduleUrl = new URL(
      `${import.meta.env.BASE_URL}vendor/heic-to/decoder.js`,
      self.location.origin,
    );
    const { heicTo } = (await import(
      /* @vite-ignore */ moduleUrl.href
    )) as typeof import('heic-to/csp');
    const bitmap = await heicTo({ blob: event.data, type: 'bitmap' });
    if (bitmap.width * bitmap.height > LIMITS.imagePixels) {
      bitmap.close();
      throw new Error('Image exceeds 60 megapixels.');
    }
    // Transfer decoded pixels; encoding on an HTML canvas also supports browsers without OffscreenCanvas.
    self.postMessage({ bitmap }, { transfer: [bitmap] });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : 'Unable to decode this HEIC photo.',
    });
  }
};
