import { useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import { zoomLevel } from './collage';
import type { Crop, Editor } from './collage';
interface Props {
  id: string;
  crop: Crop;
  editor: Editor;
  disabled: boolean;
  onPreview: (editor: Editor | null) => void;
  onCommit: (editor: Editor) => void;
}
export default function ZoomControl({ id, crop, editor, disabled, onPreview, onCommit }: Props) {
  const gesture = useRef<{ editor: Editor; result: Editor | null; zoom: number } | null>(null);
  const percent = Math.round(zoomLevel(crop) * 100);
  function change(value: number) {
    const base = gesture.current?.editor ?? editor;
    const next = {
      ...base,
      crops: { ...base.crops, [id]: { ...crop, zoom: Math.max(1, Math.min(4, value / 100)) } },
    };
    if (gesture.current) {
      gesture.current.result = next;
      onPreview(next);
    } else onCommit(next);
  }
  function finish(commit: boolean) {
    const drag = gesture.current;
    gesture.current = null;
    onPreview(null);
    if (commit && drag?.result && drag.zoom !== zoomLevel(drag.result.crops[id]))
      onCommit(drag.result);
  }
  function changeAt(clientX: number, input: HTMLInputElement) {
    const bounds = input.getBoundingClientRect();
    const track = Math.max(1, bounds.width - 16);
    change(Math.round(100 + Math.max(0, Math.min(1, (clientX - bounds.left - 8) / track)) * 300));
  }
  return (
    <div className="zoom-control">
      <label className="control-label" htmlFor="photo-zoom">
        Zoom <span aria-hidden="true">{percent}%</span>
      </label>
      <div className="zoom-row">
        <button
          className="icon-button"
          aria-label="Zoom photo out"
          disabled={disabled || percent <= 100}
          onClick={() => change(percent - 10)}
        >
          <Minus size={15} />
        </button>
        <input
          id="photo-zoom"
          type="range"
          min="100"
          max="400"
          step="1"
          value={percent}
          aria-valuetext={`${percent}%`}
          disabled={disabled}
          onPointerDown={(event) => {
            if (event.button !== 0 || gesture.current) return;
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            gesture.current = { editor, result: null, zoom: zoomLevel(crop) };
            changeAt(event.clientX, event.currentTarget);
          }}
          onPointerMove={(event) => {
            if (gesture.current) changeAt(event.clientX, event.currentTarget);
          }}
          onChange={(event) => change(Number(event.target.value))}
          onPointerUp={() => finish(true)}
          onPointerCancel={() => finish(false)}
          onLostPointerCapture={() => {
            if (gesture.current) finish(false);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && gesture.current) {
              event.preventDefault();
              finish(false);
            }
          }}
        />
        <button
          className="icon-button"
          aria-label="Zoom photo in"
          disabled={disabled || percent >= 400}
          onClick={() => change(percent + 10)}
        >
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}
