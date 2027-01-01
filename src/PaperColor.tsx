import { useRef, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { HexColorPicker } from 'react-colorful';
import { contrastInk } from './styles/shared';
import { isCustomPaper, papers } from './papers';

interface Props {
  color: string;
  disabled: boolean;
  onPreview: (color: string | null) => void;
  onChange: (color: string) => void;
}

function normalizeHex(text: string) {
  const digits = text.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(digits)) return '#' + digits.replace(/./g, '$&$&');
  return /^[0-9a-f]{6}$/.test(digits) ? '#' + digits : null;
}

export default function PaperColor({ color, disabled, onPreview, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const startedOutside = useRef(false);
  const [hex, setHex] = useState(color);
  const custom = isCustomPaper(color);
  const validColor = normalizeHex(hex);

  function open(trigger: HTMLButtonElement) {
    setHex(color);
    const panel = dialog.current!;
    const anchor = trigger.closest('.paper-control')!.getBoundingClientRect();
    panel.style.setProperty('--paper-left', anchor.left - 264 + 'px');
    panel.style.setProperty('--paper-top', anchor.bottom + 14 + 'px');
    panel.showModal();
  }

  function preview(text: string) {
    setHex(text);
    const next = normalizeHex(text);
    if (next) onPreview(next);
  }

  function cancel() {
    dialog.current?.close();
    onPreview(null);
  }

  return (
    <div className="paper-control" role="group" aria-label="Paper color">
      <span>Paper color</span>
      <div className="swatches">
        {papers.map((paper) => (
          <button
            key={paper.color}
            title={paper.name}
            aria-label={paper.name}
            aria-pressed={color === paper.color}
            style={{ background: paper.color }}
            className={color === paper.color ? 'active' : ''}
            onClick={() => onChange(paper.color)}
          >
            {color === paper.color && <Check size={14} color={contrastInk(color)} />}
          </button>
        ))}
        <button
          className={custom ? 'custom-swatch active' : 'custom-swatch'}
          aria-label="Custom paper color"
          title={custom ? 'Edit paper color ' + color : 'Custom paper color'}
          aria-haspopup="dialog"
          aria-pressed={custom}
          disabled={disabled}
          onClick={(event) => open(event.currentTarget)}
        >
          <span style={custom ? { background: color, color: contrastInk(color) } : undefined}>
            {custom ? <Check size={14} /> : <Plus size={14} />}
          </span>
        </button>
      </div>
      <dialog
        ref={dialog}
        className="paper-picker"
        aria-label="Custom paper color"
        onCancel={cancel}
        onPointerDownCapture={(event) => {
          startedOutside.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (startedOutside.current && event.target === event.currentTarget) cancel();
        }}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!validColor) return;
            dialog.current?.close();
            onChange(validColor);
          }}
        >
          <strong>Custom paper color</strong>
          <HexColorPicker color={color} onChange={preview} />
          <label>
            <span className="color-sample" style={{ background: color }} />
            Hex
            <input
              type="text"
              spellCheck={false}
              autoComplete="off"
              value={hex}
              onFocus={(event) => event.target.select()}
              onChange={(event) => preview(event.target.value)}
              aria-invalid={!validColor}
              aria-describedby={validColor ? undefined : 'hex-error'}
            />
          </label>
          {!validColor && <small id="hex-error">Use 3 or 6 hex digits, like #427A65.</small>}
          <div className="color-actions">
            <button type="button" className="text-button" onClick={cancel}>
              Cancel
            </button>
            <button className="primary-button" disabled={!validColor}>
              Apply
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
