import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, GripVertical, Star, X } from 'lucide-react';
import type { Photo } from './collage';
import { usePhotoReorder } from './usePhotoReorder';

interface Props {
  photos: Photo[];
  highlightId: string | undefined;
  onHighlight: (id: string) => void;
  selected: string | null;
  disabled: boolean;
  onSelect: (id: string) => void;
  onReorder: (source: string, target: string) => void;
  onMove: (id: string, direction: number) => void;
  onRemove: (id: string) => void;
}
export default function PhotoTray({
  photos,
  highlightId,
  onHighlight,
  selected,
  disabled,
  onSelect,
  onReorder,
  onMove,
  onRemove,
}: Props) {
  const { list, ghost, source, target, lifted, begin, move, end, cancel } = usePhotoReorder(
    photos,
    disabled,
    onSelect,
    onReorder,
  );
  return (
    <>
      <div className={`photo-list ${source ? 'is-sorting' : ''}`} ref={list}>
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            data-photo-id={photo.id}
            className={`photo-card ${selected === photo.id ? 'selected' : ''} ${source === photo.id ? 'is-dragging' : ''} ${source === photo.id && target && target !== source ? 'drop-target' : ''}`}
          >
            <button
              className="photo-select"
              draggable={false}
              onClick={() => onSelect(photo.id)}
              aria-label={`Edit ${photo.name}, photo ${String(index + 1).padStart(2, '0')}`}
              aria-pressed={selected === photo.id}
              onPointerDown={(event) => {
                if (event.pointerType === 'mouse') begin(event, photo.id);
              }}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={cancel}
              onLostPointerCapture={cancel}
              onKeyDown={(event) => {
                if (event.key === 'Escape') cancel();
              }}
            >
              {photo.poster && <span className="video-badge">Video</span>}
              <img src={photo.poster ?? photo.url} alt={photo.name} draggable={false} />
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            </button>
            {highlightId && (
              <button
                className="highlight-photo"
                disabled={disabled}
                aria-label={`Highlight ${photo.name}, photo ${index + 1}`}
                aria-pressed={photo.id === highlightId}
                title={photo.id === highlightId ? 'Highlighted photo' : 'Make this the highlight'}
                onClick={() =>
                  photo.id === highlightId ? onSelect(photo.id) : onHighlight(photo.id)
                }
              >
                <Star size={16} fill={photo.id === highlightId ? 'currentColor' : 'none'} />
              </button>
            )}
            <button
              className="reorder-handle"
              disabled={disabled}
              aria-label={`Drag to reorder ${photo.name}`}
              title="Drag to reorder; or use the arrow buttons below"
              onPointerDown={(event) => begin(event, photo.id)}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={cancel}
              onLostPointerCapture={cancel}
              onKeyDown={(event) => {
                if (event.key === 'Escape') cancel();
              }}
            >
              <GripVertical size={15} />
            </button>
            <div className="photo-tools">
              <button
                aria-label={`Move ${photo.name} earlier`}
                disabled={index === 0 || disabled}
                onClick={() => onMove(photo.id, -1)}
              >
                <ArrowLeft size={13} />
              </button>
              <button
                aria-label={`Move ${photo.name} later`}
                disabled={index === photos.length - 1 || disabled}
                onClick={() => onMove(photo.id, 1)}
              >
                <ArrowRight size={13} />
              </button>
              <button
                aria-label={`Remove ${photo.name}`}
                disabled={disabled}
                onClick={() => onRemove(photo.id)}
              >
                <X size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
      {!!photos.length && (
        <p className="tray-hint">
          {source
            ? 'Release to place · Esc to cancel'
            : highlightId
              ? 'Star a photo to highlight it. Drag to reorder.'
              : 'Drag photos or their grip to reorder.'}
        </p>
      )}
      {lifted &&
        createPortal(
          <div
            ref={ghost}
            className="photo-drag-preview"
            aria-hidden="true"
            style={{
              width: lifted.width,
              height: lifted.height,
              transform: `translate3d(${lifted.x}px, ${lifted.y}px, 0) rotate(3deg) scale(1.04)`,
            }}
          >
            <img src={lifted.photo.poster ?? lifted.photo.url} alt="" draggable={false} />
            <span>
              <GripVertical size={12} /> Moving photo
            </span>
          </div>,
          document.body,
        )}
    </>
  );
}
