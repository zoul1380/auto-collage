import { render } from './collage';
import type { Editor, Photo } from './model';
import { loopSeconds } from './styles/animations';

export function loadVideo(url: string, signal: AbortSignal): Promise<HTMLVideoElement> {
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'auto';
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timeout);
      signal.removeEventListener('abort', fail);
      video.onloadeddata = video.onerror = null;
    };
    const fail = () => {
      cleanup();
      video.removeAttribute('src');
      video.load();
      reject(new Error('This browser could not decode the video. Try MP4 or WebM.'));
    };
    const timeout = setTimeout(fail, 30000);
    video.onerror = fail;
    video.onloadeddata = () => {
      cleanup();
      resolve(video);
    };
    signal.addEventListener('abort', fail);
    if (signal.aborted) fail();
    else video.src = url;
  });
}

export const videoFormats = ['video/webm', 'video/mp4'].filter(
  (type) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type),
);

export async function exportVideo(
  photos: Photo[],
  editor: Editor,
  sources: Map<string, HTMLImageElement | HTMLVideoElement>,
  edge: number,
  format: string,
) {
  const canvas = document.createElement('canvas');
  const images = new Map(sources);
  const clips: HTMLVideoElement[] = [];
  const controller = new AbortController();
  let stream: MediaStream | undefined;
  let frame = 0;
  try {
    for (const photo of photos) {
      if (!photo.poster) continue;
      const clip = await loadVideo(photo.url, controller.signal);
      clips.push(clip);
      images.set(photo.id, clip);
    }
    render(canvas, photos, editor, images, edge, 0);
    stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: format, videoBitsPerSecond: 12000000 });
    const chunks: Blob[] = [];
    await Promise.all(clips.map((clip) => clip.play()));
    return await new Promise<Blob>((resolve, reject) => {
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onerror = () => reject(new Error('Video recording failed. Try a smaller size.'));
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: format });
        if (blob.size) resolve(blob);
        else reject(new Error('Video recording produced no frames.'));
      };
      recorder.start();
      const start = performance.now();
      const draw = () => {
        const seconds = (performance.now() - start) / 1000;
        if (seconds >= loopSeconds) {
          recorder.stop();
          return;
        }
        try {
          render(canvas, photos, editor, images, edge, seconds);
          frame = requestAnimationFrame(draw);
        } catch (error) {
          reject(error);
          recorder.stop();
        }
      };
      draw();
    });
  } finally {
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach((track) => track.stop());
    clips.forEach((clip) => {
      clip.pause();
      clip.removeAttribute('src');
      clip.load();
    });
    canvas.width = canvas.height = 0;
  }
}
