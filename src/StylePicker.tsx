import { useState } from 'react';
import { Check } from 'lucide-react';
import { collageStyles, collectionFor, collectionNames, getStyle } from './styles/registry';
import type { Layout } from './model';
import StyleThumbnail from './StyleThumbnail';

interface Props {
  layout: Layout;
  onChange: (layout: Layout) => void;
}

export default function StylePicker({ layout, onChange }: Props) {
  const selected = getStyle(layout);
  const collection = collectionFor(layout);
  const [view, setView] = useState({ layout, collection });
  // Undo, redo and starting over can change the selected collection from outside the picker.
  if (view.layout !== layout) setView({ layout, collection });

  return (
    <fieldset>
      <legend className="visually-hidden">Choose your style</legend>
      <div className="style-collections" role="group" aria-label="Style collection">
        {collectionNames.map((name) => (
          <button
            key={name}
            aria-pressed={view.collection === name}
            onClick={() => setView({ layout, collection: name })}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="layout-options">
        {collageStyles
          .filter((option) => option.collection === view.collection)
          .map((option) => (
            <button
              key={option.id}
              className={`layout-option ${layout === option.id ? 'active' : ''}`}
              aria-pressed={layout === option.id}
              onClick={() => onChange(option.id)}
            >
              <StyleThumbnail thumbnail={option.thumbnail} shape={option.shape} />
              <span>{option.name}</span>
              {layout === option.id && <Check size={12} />}
            </button>
          ))}
      </div>
      <p className="field-note">
        {view.collection === collection ? selected.note : `Current style · ${selected.name}`}
      </p>
    </fieldset>
  );
}
