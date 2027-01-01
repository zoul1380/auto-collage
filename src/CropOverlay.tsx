import { useId, useRef } from 'react';
import { frameMetrics, framePhotos, panCrop, placements } from './collage';
import type { Crop, Editor, Photo } from './collage';
import { getStyle } from './styles/registry';
interface Props {
  photos: Photo[];
  editor: Editor;
  selected: string | null;
  showOutline: boolean;
  disabled: boolean;
  onSelect: (id: string) => void;
  onPreview: (editor: Editor | null) => void;
  onCommit: (editor: Editor) => void;
}
interface Gesture {
  id: string;
  pointer: number;
  startX: number;
  startY: number;
  angle: number;
  width: number;
  height: number;
  crop: Crop;
  editor: Editor;
  result: Editor | null;
}
export default function CropOverlay({
  photos: ordered,
  editor,
  selected,
  showOutline,
  disabled,
  onSelect,
  onPreview,
  onCommit,
}: Props) {
  const gesture = useRef<Gesture | null>(null);
  const clipId = useId();
  const photos = framePhotos(ordered, editor);
  // Neighboring frames can interlock, so only the visible part of a photo should catch a drag.
  const outline = getStyle(editor.settings.layout).shape?.path(1, 1);
  const tiles = placements(
    photos.length,
    editor.settings,
    photos.map((p) => p.width / p.height),
  );
  function cancel() {
    gesture.current = null;
    onPreview(null);
  }
  return (
    <div className="crop-overlay" aria-label="Photo framing controls">
      {outline && (
        <svg width="0" height="0" aria-hidden="true">
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <path d={outline} transform="translate(.5 .5)" />
            </clipPath>
          </defs>
        </svg>
      )}
      {photos.map((photo, index) => {
        const tile = tiles[index];
        const outlined = showOutline && selected === photo.id;
        const metrics = frameMetrics(
          tile.w * editor.settings.ratio,
          tile.h,
          editor.settings.layout,
        );
        const crop = editor.crops[photo.id] ?? { x: 0.5, y: 0.5, fit: false };
        return (
          <div
            key={photo.id}
            className={`frame-hit-area ${outlined ? 'frame-selected' : ''}`}
            style={{
              left: `${tile.x * 100}%`,
              top: `${tile.y * 100}%`,
              width: `${tile.w * 100}%`,
              height: `${tile.h * 100}%`,
              transform: `rotate(${tile.angle}rad)`,
            }}
          >
            <button
              className="crop-drag-surface"
              disabled={disabled}
              aria-label={`Reframe ${photo.name}, photo ${editor.ids.indexOf(photo.id) + 1}`}
              aria-describedby="canvas-gesture-hint"
              aria-pressed={selected === photo.id}
              style={{
                clipPath: outline ? `url(#${clipId})` : undefined,
                left: `${(metrics.border / (tile.w * editor.settings.ratio)) * 100}%`,
                top: `${(metrics.border / tile.h) * 100}%`,
                width: `${(metrics.width / (tile.w * editor.settings.ratio)) * 100}%`,
                height: `${(metrics.height / tile.h) * 100}%`,
              }}
              onFocus={() => onSelect(photo.id)}
              onPointerDown={(event) => {
                if (event.button !== 0 || disabled || gesture.current) return;
                event.preventDefault();
                event.currentTarget.focus({ preventScroll: true });
                event.currentTarget.setPointerCapture(event.pointerId);
                onSelect(photo.id);
                const stage = event.currentTarget.closest('.canvas-wrap')?.getBoundingClientRect();
                if (!stage) return;
                const m = frameMetrics(
                  tile.w * stage.width,
                  tile.h * stage.height,
                  editor.settings.layout,
                );
                gesture.current = {
                  id: photo.id,
                  pointer: event.pointerId,
                  startX: event.clientX,
                  startY: event.clientY,
                  angle: tile.angle,
                  width: m.width,
                  height: m.height,
                  crop,
                  editor,
                  result: null,
                };
              }}
              onPointerMove={(event) => {
                const drag = gesture.current;
                if (!drag || drag.pointer !== event.pointerId || drag.id !== photo.id) return;
                const dx = event.clientX - drag.startX,
                  dy = event.clientY - drag.startY;
                if (Math.hypot(dx, dy) < 2 && !drag.result) return;
                const localX = Math.cos(drag.angle) * dx + Math.sin(drag.angle) * dy,
                  localY = -Math.sin(drag.angle) * dx + Math.cos(drag.angle) * dy;
                const next = panCrop(
                  photo.width,
                  photo.height,
                  drag.width,
                  drag.height,
                  drag.crop,
                  localX,
                  localY,
                );
                if (next.x === drag.crop.x && next.y === drag.crop.y) {
                  drag.result = null;
                  onPreview(null);
                  return;
                }
                drag.result = { ...drag.editor, crops: { ...drag.editor.crops, [photo.id]: next } };
                onPreview(drag.result);
              }}
              onPointerUp={(event) => {
                const drag = gesture.current;
                if (!drag || drag.pointer !== event.pointerId) return;
                gesture.current = null;
                onPreview(null);
                if (drag.result) onCommit(drag.result);
              }}
              onPointerCancel={(event) => {
                if (gesture.current?.pointer === event.pointerId) cancel();
              }}
              onLostPointerCapture={(event) => {
                if (gesture.current?.pointer === event.pointerId) cancel();
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  cancel();
                  return;
                }
                const direction = {
                  ArrowLeft: [-1, 0],
                  ArrowRight: [1, 0],
                  ArrowUp: [0, -1],
                  ArrowDown: [0, 1],
                }[event.key];
                if (!direction || disabled) return;
                event.preventDefault();
                const stage = event.currentTarget.closest('.canvas-wrap')?.getBoundingClientRect();
                if (!stage) return;
                const m = frameMetrics(
                  tile.w * stage.width,
                  tile.h * stage.height,
                  editor.settings.layout,
                );
                const step = event.shiftKey ? 30 : 10;
                const next = panCrop(
                  photo.width,
                  photo.height,
                  m.width,
                  m.height,
                  crop,
                  direction[0] * step,
                  direction[1] * step,
                );
                if (next.x !== crop.x || next.y !== crop.y)
                  onCommit({ ...editor, crops: { ...editor.crops, [photo.id]: next } });
              }}
            />
            {outline && outlined && (
              <svg
                className="frame-outline"
                viewBox="-.5 -.5 1 1"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d={outline} fill="none" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}
