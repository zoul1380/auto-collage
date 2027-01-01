import { useEffect, useReducer, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  ArrowDownToLine,
  Proportions,
  RotateCcw,
  Scan,
  ImagePlus,
  Layers,
  LoaderCircle,
  LockKeyhole,
  Plus,
  Redo2,
  Shuffle,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { defaults, highlightedPhoto, render, reorderPhotos } from './collage';
import type { Editor, Photo, Settings } from './collage';
import { historyReducer } from './history';
import { exportVideo, videoFormats } from './video';
import { importPhoto } from './import';
import { exportCollage } from './export';
import { LIMITS } from './limits';
import PhotoTray from './PhotoTray';
import CropOverlay from './CropOverlay';
import ZoomControl from './ZoomControl';
import StylePicker from './StylePicker';
import PaperColor from './PaperColor';
import { contrastInk } from './styles/shared';
import { getStyle } from './styles/registry';

export default function App() {
  const [history, dispatch] = useReducer(historyReducer, {
    past: [],
    present: { ids: [], settings: defaults, crops: {} },
    future: [],
  });
  const [draft, setDraft] = useState<Editor | null>(null);
  const editor = draft ?? history.present;
  const activeStyle = getStyle(editor.settings.layout);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const photoRef = useRef<Photo[]>([]);
  const images = useRef(new Map<string, HTMLImageElement | HTMLVideoElement>());
  const [busy, setBusy] = useState(false),
    [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState(''),
    [errors, setErrors] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [format, setFormat] = useState('image/png'),
    [edge, setEdge] = useState(2048),
    [videoEdge, setVideoEdge] = useState(1080);
  const recording = format.startsWith('video/');
  const [paused, setPaused] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [dragging, setDragging] = useState(false);
  const [renderError, setRenderError] = useState('');
  const input = useRef<HTMLInputElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    controller = useRef<AbortController | null>(null);
  const ordered = editor.ids
    .map((id) => photos.find((p) => p.id === id))
    .filter((p): p is Photo => !!p);
  const current = ordered.find((p) => p.id === selected);
  const crop = current ? (editor.crops[current.id] ?? { x: 0.5, y: 0.5, fit: false }) : null;
  const setEditor = (value: Editor) => {
    setDraft(null);
    dispatch({ type: 'set', value });
  };
  const update = (value: Partial<Settings>) =>
    setEditor({ ...editor, settings: { ...editor.settings, ...value } });

  useEffect(
    () => () => {
      controller.current?.abort();
      photoRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    },
    [],
  );
  useEffect(() => {
    const scenePhotos = editor.ids
      .map((id) => photos.find((p) => p.id === id))
      .filter((p): p is Photo => !!p);
    const clips = scenePhotos
      .map((p) => images.current.get(p.id))
      .filter((source) => source instanceof HTMLVideoElement);
    const moving =
      !paused &&
      !draft &&
      !exporting &&
      scenePhotos.length > 0 &&
      (!!activeStyle.motion || clips.length > 0);
    if (moving) {
      clips.forEach((clip) => void clip.play().catch(() => setPaused(true)));
    }
    const start = performance.now();
    let last = -Infinity;
    let frame = requestAnimationFrame(function draw(now) {
      if (now - last < 1000 / 30) {
        frame = requestAnimationFrame(draw);
        return;
      }
      last = now;
      try {
        if (canvas.current)
          render(
            canvas.current,
            scenePhotos,
            editor,
            images.current,
            1100,
            moving ? (now - start) / 1000 : undefined,
          );
        if (moving) frame = requestAnimationFrame(draw);
        setRenderError('');
      } catch {
        setRenderError('The preview could not render. Try removing a large photo.');
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      clips.forEach((clip) => clip.pause());
    };
  }, [editor, photos, paused, draft, exporting, activeStyle]);

  async function addFiles(files: File[]) {
    if (controller.current || busy || exporting || !files.length) return;
    const retainedPixels = photoRef.current.reduce((sum, p) => sum + p.width * p.height, 0);
    const capacity = LIMITS.photos - photoRef.current.length;
    if (capacity <= 0) {
      setErrors([
        'This session holds up to 30 photos, including undo history. Start a new collage to free them.',
      ]);
      return;
    }
    setBusy(true);
    setErrors(
      files.length > capacity
        ? [`Only the first ${capacity} photos will be added (30 per session).`]
        : [],
    );
    const abort = new AbortController();
    controller.current = abort;
    const added: Photo[] = [];
    let pixels = retainedPixels;
    try {
      for (const [i, file] of files.slice(0, capacity).entries()) {
        if (abort.signal.aborted) break;
        setStatus(`Preparing photo ${i + 1} of ${Math.min(files.length, capacity)}…`);
        try {
          const result = await importPhoto(file, abort.signal);
          if (pixels + result.photo.width * result.photo.height > LIMITS.sessionPixels) {
            URL.revokeObjectURL(result.photo.url);
            throw new Error(
              'This session exceeds the 160-megapixel memory budget. Use smaller images.',
            );
          }
          pixels += result.photo.width * result.photo.height;
          added.push(result.photo);
          images.current.set(result.photo.id, result.image);
          photoRef.current = [...photoRef.current, result.photo];
          setPhotos([...photoRef.current]);
          dispatch({ type: 'add-photo', id: result.photo.id });
        } catch (error) {
          if (abort.signal.aborted) break;
          setErrors((prev) => [
            ...prev,
            `${file.name}: ${error instanceof Error ? error.message : 'Import failed.'}`,
          ]);
        }
      }
      setStatus(
        abort.signal.aborted
          ? `Import cancelled. ${added.length} photos added.`
          : `${added.length} photo${added.length === 1 ? '' : 's'} added. Your photos stay on this device.`,
      );
    } finally {
      setBusy(false);
      controller.current = null;
    }
  }
  function clear() {
    controller.current?.abort();
    // Reload clears both image resources and undo history; confirmation prevents accidental loss.
    if (window.confirm('Start a new collage? Your current photos and edits will be cleared.'))
      window.location.reload();
  }
  async function download() {
    setExporting(true);
    setErrors([]);
    try {
      const blob = recording
        ? await exportVideo(ordered, editor, images.current, videoEdge, format)
        : await exportCollage(
            ordered,
            editor,
            images.current,
            format === 'image/webp' ? Math.min(edge, 16383) : edge,
            format,
          );
      if (blob.type !== format)
        throw new Error('Your browser does not support the selected export format. Try PNG.');
      const url = URL.createObjectURL(blob),
        a = document.createElement('a');
      a.href = url;
      a.download = `gather-collage.${format === 'image/jpeg' ? 'jpg' : format.split('/')[1]}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setStatus('Your collage is ready. Downloaded with a little love.');
    } catch (error) {
      setErrors([
        `Export failed: ${error instanceof Error ? error.message : 'Try the 2048 px size.'}`,
      ]);
    } finally {
      setExporting(false);
    }
  }
  function move(id: string, direction: number) {
    const ids = [...editor.ids],
      i = ids.indexOf(id),
      j = i + direction;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setEditor({ ...editor, ids });
  }
  function reorder(source: string, target: string) {
    const ids = reorderPhotos(editor.ids, source, target);
    if (ids === editor.ids) return;
    setEditor({ ...editor, ids });
    setSelected(source);
    setStatus(`Photo moved to position ${ids.indexOf(source) + 1} of ${ids.length}.`);
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="./" aria-label="Gather home">
          <span className="brand-symbol">
            <Layers size={23} />
          </span>
          gather<span className="brand-dot">.</span>
        </a>
        <span className="tagline">a little collection of moments</span>
        <div className="top-actions">
          <span className="privacy">
            <LockKeyhole size={13} /> Yours, and only yours
          </span>
          <button className="text-button" onClick={clear} disabled={busy || !photos.length}>
            New collage <Plus size={15} />
          </button>
        </div>
      </header>
      <main>
        <h1 className="visually-hidden">Gather collage editor</h1>
        <input
          ref={input}
          type="file"
          accept="video/*,.mp4,.webm,.mov,image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
          multiple
          className="visually-hidden"
          aria-label="Choose photos"
          onChange={(e) => {
            void addFiles(Array.from(e.target.files ?? []));
            e.target.value = '';
          }}
          disabled={busy}
        />
        <div className="workspace">
          <aside className="photo-panel">
            <div className="panel-heading">
              <h2>
                Your moments <span>{ordered.length.toString().padStart(2, '0')}</span>
              </h2>
              <button
                className="icon-button"
                aria-label="Add photos"
                onClick={() => input.current?.click()}
                disabled={busy}
              >
                <Plus size={18} />
              </button>
            </div>
            <button
              className={`drop-zone ${dragging ? 'dragging' : ''}`}
              disabled={busy}
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void addFiles(Array.from(e.dataTransfer.files));
              }}
            >
              <span className="upload-icon">
                {busy ? <LoaderCircle className="spin" size={23} /> : <ImagePlus size={23} />}
              </span>
              <strong>{busy ? 'Gathering your photos…' : 'Drop some memories here'}</strong>
              <span>
                or <u>browse photos & videos</u>
              </span>
              <small>Photos up to 20 MB · Videos up to 100 MB</small>
            </button>
            {busy && (
              <button className="text-button cancel" onClick={() => controller.current?.abort()}>
                Cancel import
              </button>
            )}
            <PhotoTray
              photos={ordered}
              highlightId={highlightedPhoto(editor)}
              onHighlight={(id) => {
                setEditor({ ...editor, highlightId: id });
                setSelected(id);
              }}
              selected={selected}
              disabled={busy || exporting}
              onSelect={setSelected}
              onReorder={reorder}
              onMove={move}
              onRemove={(id) => {
                setEditor({ ...editor, ids: editor.ids.filter((photoId) => photoId !== id) });
                if (selected === id) setSelected(null);
              }}
            />
            {!ordered.length && (
              <div className="tray-empty">
                <p>
                  Your story starts with
                  <br />a few favorite photos.
                </p>
                <div className="tiny-line" />
              </div>
            )}
            <div className="local-note">
              <LockKeyhole size={14} />
              <p>
                Made right here in your browser.
                <br />
                Your photos never leave your device.
              </p>
            </div>
          </aside>
          <section className="preview-panel" aria-label="Collage preview">
            <div className="preview-toolbar">
              <div className="shape-control">
                <Proportions size={17} aria-hidden="true" />
                <label className="control-label" htmlFor="ratio">
                  Canvas shape
                </label>
                <select
                  id="ratio"
                  value={editor.settings.ratio}
                  onChange={(e) => update({ ratio: Number(e.target.value) })}
                >
                  <option value={1}>Square · 1:1</option>
                  <option value={0.8}>Portrait · 4:5</option>
                  <option value={1.5}>Landscape · 3:2</option>
                </select>
              </div>
              <div>
                <button
                  className="icon-button"
                  aria-label="Undo"
                  disabled={!history.past.length || busy}
                  onClick={() => dispatch({ type: 'undo' })}
                >
                  <Undo2 size={17} />
                </button>
                <button
                  className="icon-button"
                  aria-label="Redo"
                  disabled={!history.future.length || busy}
                  onClick={() => dispatch({ type: 'redo' })}
                >
                  <Redo2 size={17} />
                </button>
                <span className="toolbar-divider" />
                <button
                  className="shuffle-button"
                  disabled={!ordered.length || busy || !activeStyle.canRemix}
                  title={
                    activeStyle.canRemix
                      ? 'Try another arrangement'
                      : 'This style uses a fixed composition'
                  }
                  onClick={() => update({ seed: editor.settings.seed + 1 })}
                >
                  <Shuffle size={15} /> Remix
                </button>
              </div>
            </div>
            <div className="canvas-settings" role="group" aria-label="Canvas settings">
              <PaperColor
                color={editor.settings.background}
                disabled={busy}
                onPreview={(background) =>
                  setDraft(
                    background ? { ...editor, settings: { ...editor.settings, background } } : null,
                  )
                }
                onChange={(background) => {
                  if (background === history.present.settings.background) setDraft(null);
                  else update({ background });
                }}
              />
              <div className="spacing-control">
                <label className="control-label" htmlFor="spacing">
                  Spacing <span aria-hidden="true">{editor.settings.spacing}</span>
                </label>
                <input
                  id="spacing"
                  type="range"
                  min="4"
                  max="50"
                  value={editor.settings.spacing}
                  onChange={(e) => update({ spacing: Number(e.target.value) })}
                />
              </div>
              <label className="toggle-row">
                <span>{activeStyle.decorationLabel ?? 'Finishing touches'}</span>
                <input
                  type="checkbox"
                  checked={!!activeStyle.decorationLabel && editor.settings.decorations}
                  disabled={!activeStyle.decorationLabel}
                  onChange={(e) => update({ decorations: e.target.checked })}
                />
              </label>
            </div>
            <div
              className={`canvas-stage ${ordered.length ? 'has-photos' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void addFiles(Array.from(e.dataTransfer.files));
              }}
            >
              <div
                className="canvas-wrap"
                style={{ '--canvas-ratio': editor.settings.ratio } as CSSProperties}
              >
                <canvas
                  ref={canvas}
                  aria-label={`${activeStyle.name} collage with ${ordered.length} photos`}
                />
                {!!ordered.length && (
                  <CropOverlay
                    photos={ordered}
                    editor={editor}
                    selected={selected}
                    showOutline={!activeStyle.motion || paused || !!draft}
                    disabled={busy || exporting}
                    onSelect={setSelected}
                    onPreview={setDraft}
                    onCommit={setEditor}
                  />
                )}
                {!ordered.length && (
                  <div
                    className="empty-canvas"
                    style={{
                      backgroundColor: editor.settings.background,
                      color: contrastInk(editor.settings.background),
                    }}
                  >
                    <div className="sample-stack">
                      <div className="sample-card card-back">
                        <div className="sample-landscape mountains" />
                      </div>
                      <div className="sample-card card-front">
                        <div className="sample-landscape sunset">
                          <div className="sun" />
                          <div className="hill one" />
                          <div className="hill two" />
                        </div>
                        <span>a moment to remember</span>
                      </div>
                      <span className="sample-tape" />
                      <Sparkles className="sample-spark" size={25} />
                    </div>
                    <h2>A place for your favorite things.</h2>
                    <p>Add your photos. We’ll bring them together.</p>
                    <button
                      className="primary-button"
                      onClick={() => input.current?.click()}
                      disabled={busy}
                    >
                      <Plus size={17} /> Add your photos
                    </button>
                    <span className="empty-caption">
                      a weekend away, a familiar face, the little things.
                    </span>
                  </div>
                )}
              </div>
            </div>
            {!!ordered.length && (
              <p
                className={current ? 'visually-hidden' : 'canvas-gesture-hint'}
                id="canvas-gesture-hint"
              >
                Select a photo to adjust it. Drag or use the arrow keys to reframe.
              </p>
            )}
            {current && crop && (
              <fieldset className="crop-controls">
                <legend className="visually-hidden">Photo framing</legend>
                <div className="framing-header">
                  <span className="photo-name" title={current.name}>
                    <Scan size={16} />
                    <span>{current.name}</span>
                  </span>
                  <label className="toggle-row">
                    <span>Fit photo</span>
                    <input
                      type="checkbox"
                      checked={crop.fit}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          crops: {
                            ...editor.crops,
                            [current.id]: { ...crop, fit: e.target.checked },
                          },
                        })
                      }
                    />
                  </label>
                  <button
                    className="text-button"
                    onClick={() =>
                      setEditor({
                        ...editor,
                        crops: { ...editor.crops, [current.id]: { x: 0.5, y: 0.5, fit: false } },
                      })
                    }
                  >
                    <RotateCcw size={14} /> Reset framing
                  </button>
                </div>
                <div className="framing-sliders">
                  <ZoomControl
                    key={current.id}
                    id={current.id}
                    crop={crop}
                    editor={editor}
                    disabled={busy || exporting}
                    onPreview={setDraft}
                    onCommit={setEditor}
                  />
                  {!crop.fit && (
                    <>
                      {(['x', 'y'] as const).map((axis) => (
                        <label className="control-label crop-label" key={axis}>
                          {axis === 'x' ? 'Horizontal focus' : 'Vertical focus'}
                          <span aria-hidden="true">{Math.round(crop[axis] * 100)}%</span>
                          <input
                            aria-label={axis === 'x' ? 'Horizontal focus' : 'Vertical focus'}
                            type="range"
                            min="0"
                            max="1"
                            step=".01"
                            value={crop[axis]}
                            onChange={(e) =>
                              setEditor({
                                ...editor,
                                crops: {
                                  ...editor.crops,
                                  [current.id]: { ...crop, [axis]: Number(e.target.value) },
                                },
                              })
                            }
                          />
                        </label>
                      ))}
                    </>
                  )}
                </div>
              </fieldset>
            )}
          </section>
          <aside className="settings-panel">
            <div className="panel-heading">
              <h2>Collage style</h2>
              <Sparkles size={16} />
            </div>
            <div className="settings-body">
              <StylePicker
                layout={editor.settings.layout}
                onChange={(layout) => update({ layout })}
              />
              {!!ordered.length &&
                (activeStyle.motion || ordered.some((photo) => photo.poster)) && (
                  <button
                    className="text-button"
                    disabled={exporting}
                    onClick={() => setPaused(!paused)}
                  >
                    {paused ? 'Play preview' : 'Pause preview'}
                  </button>
                )}
              <div className="export-options">
                <label htmlFor="format">
                  File type
                  <select id="format" value={format} onChange={(e) => setFormat(e.target.value)}>
                    <option value="image/png">PNG</option>
                    <option value="image/jpeg">JPEG</option>
                    <option value="image/webp">WebP</option>
                    {videoFormats.map((type) => (
                      <option key={type} value={type}>
                        {type === 'video/webm' ? 'WebM' : 'MP4'}
                      </option>
                    ))}
                  </select>
                </label>
                <label htmlFor="size">
                  Long edge
                  <select
                    id="size"
                    value={recording ? videoEdge : edge}
                    onChange={(e) => (recording ? setVideoEdge : setEdge)(Number(e.target.value))}
                  >
                    {recording ? (
                      <>
                        <option value={720}>720 px</option>
                        <option value={1080}>1080 px</option>
                        <option value={1920}>1920 px</option>
                      </>
                    ) : (
                      <>
                        <option value={2048}>2048 px</option>
                        <option value={4096}>4096 px</option>
                        <option value={8192}>8K · 8192 px</option>
                        <option value={16384}>
                          16K · {format === 'image/webp' ? 16383 : 16384} px
                        </option>
                      </>
                    )}
                  </select>
                </label>
              </div>
              <button
                className="download-button"
                disabled={!ordered.length || busy || exporting}
                onClick={() => void download()}
              >
                {exporting ? (
                  <LoaderCircle className="spin" size={17} />
                ) : (
                  <ArrowDownToLine size={17} />
                )}{' '}
                {exporting ? 'Making your collage…' : 'Download collage'}
              </button>
              <p className="download-note">
                {recording
                  ? '6 seconds · Silent video'
                  : activeStyle.motion || ordered.some((photo) => photo.poster)
                    ? videoFormats.length
                      ? 'Still image · Choose a video format for motion'
                      : 'This browser only supports still exports'
                    : 'Full resolution. Zero watermarks. All yours.'}
              </p>
            </div>
          </aside>
        </div>
        <div className="feedback" aria-live="polite" role="status">
          {busy && <LoaderCircle size={14} className="spin" />}
          {status}
        </div>
        {(errors.length > 0 || renderError) && (
          <div className="errors" role="alert">
            <strong>A little attention needed</strong>
            {renderError && <p>{renderError}</p>}
            {errors.map((error, i) => (
              <p key={i}>{error}</p>
            ))}
            <button
              className="text-button"
              onClick={() => {
                setErrors([]);
                setRenderError('');
              }}
            >
              Dismiss
            </button>
          </div>
        )}
        <footer>
          <span>
            <span className="footer-star">✳</span> Made for the moments between the big moments.
          </span>
          <span>
            PRIVATE BY DESIGN <span className="footer-dot">·</span> MADE TO KEEP
          </span>
        </footer>
      </main>
    </div>
  );
}
