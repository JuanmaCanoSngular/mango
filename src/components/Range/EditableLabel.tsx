import { useEffect, useRef, useState } from 'react';
import {
  clamp,
  formatCurrency,
  parseCurrencyInput,
  roundContinuousValue,
} from '../../utils/rangeUtils';

type EditableLabelProps = {
  value: number;
  boundsMin: number;
  boundsMax: number;
  otherValue: number;
  isMin: boolean;
  onCommit: (value: number) => void;
};

export default function EditableLabel({
  value,
  boundsMin,
  boundsMax,
  otherValue,
  isMin,
  onCommit,
}: EditableLabelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const commitValue = () => {
    const parsed = parseCurrencyInput(draft);

    if (parsed === null) {
      setDraft(String(value));
      setIsEditing(false);
      return;
    }

    const clamped = clamp(roundContinuousValue(parsed), boundsMin, boundsMax);
    const nextValue = isMin ? Math.min(clamped, otherValue) : Math.max(clamped, otherValue);

    onCommit(nextValue);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        className="range__label-input"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commitValue}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            commitValue();
          }

          if (event.key === 'Escape') {
            setDraft(String(value));
            setIsEditing(false);
          }
        }}
        aria-label={isMin ? 'Minimum value' : 'Maximum value'}
      />
    );
  }

  return (
    <button
      type="button"
      className="range__label-button"
      aria-label={isMin ? 'Minimum value' : 'Maximum value'}
      onClick={() => {
        setDraft(String(value));
        setIsEditing(true);
      }}
    >
      {formatCurrency(value)}
    </button>
  );
}
