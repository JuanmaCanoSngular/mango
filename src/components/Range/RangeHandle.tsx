import type { KeyboardEventHandler, PointerEventHandler } from 'react';
import type { RangeHandleId } from '../../types/range';

type RangeHandleProps = {
  handle: RangeHandleId;
  percent: number;
  value: number;
  valueMin: number;
  valueMax: number;
  isHovered: boolean;
  isDragging: boolean;
  handlesOverlap: boolean;
  onPointerDown: PointerEventHandler<HTMLButtonElement>;
  onPointerEnter: PointerEventHandler<HTMLButtonElement>;
  onPointerLeave: PointerEventHandler<HTMLButtonElement>;
  onKeyDown: KeyboardEventHandler<HTMLButtonElement>;
};

export default function RangeHandle({
  handle,
  percent,
  value,
  valueMin,
  valueMax,
  isHovered,
  isDragging,
  handlesOverlap,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  onKeyDown,
}: RangeHandleProps) {
  const overlapOffset = handlesOverlap ? (handle === 'min' ? -6 : 6) : 0;

  const zIndex = isDragging || isHovered ? 3 : handle === 'min' ? 2 : 1;

  return (
    <button
      type="button"
      role="slider"
      className={[
        'range__handle',
        handlesOverlap ? 'range__handle--overlap' : '',
        isHovered ? 'range__handle--hover' : '',
        isDragging ? 'range__handle--dragging' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        left: `${percent}%`,
        transform: `translate(${overlapOffset}px, -50%)`,
        zIndex,
      }}
      aria-label={handle === 'min' ? 'Minimum handle' : 'Maximum handle'}
      aria-valuemin={valueMin}
      aria-valuemax={valueMax}
      aria-valuenow={value}
      aria-orientation="horizontal"
      onPointerDown={onPointerDown}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onKeyDown={onKeyDown}
    />
  );
}
