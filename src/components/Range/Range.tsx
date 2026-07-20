import { useRef, useState, type KeyboardEvent } from 'react';
import type { RangeHandleId, RangeProps } from '../../types/range';
import {
  clamp,
  constrainFixedHandle,
  findNearestIndex,
  formatCurrency,
  percentToValue,
  roundContinuousValue,
  snapToNearest,
  stepRangeValue,
  valueToPercent,
} from '../../utils/rangeUtils';
import EditableLabel from './EditableLabel';
import RangeHandle from './RangeHandle';
import useRangeDrag from './useRangeDrag';
import './Range.css';

export default function Range({
  mode = 'continuous',
  min,
  max,
  rangeValues = [],
  value,
  onChange,
  editableLabels = false,
}: RangeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const [hoveredHandle, setHoveredHandle] = useState<RangeHandleId | null>(null);
  const [draggingHandle, setDraggingHandle] = useState<RangeHandleId | null>(null);

  const isFixed = mode === 'fixed';
  const boundsMin = isFixed ? rangeValues[0] : (min as number);
  const boundsMax = isFixed ? rangeValues[rangeValues.length - 1] : (max as number);
  const [minValue, maxValue] = value;

  valueRef.current = value;
  onChangeRef.current = onChange;

  const getValueFromClientX = (clientX: number) => {
    const track = trackRef.current;

    if (!track) {
      return valueRef.current[0];
    }

    const rect = track.getBoundingClientRect();

    if (!rect.width) {
      return valueRef.current[0];
    }

    const percent = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const rawValue = percentToValue(percent, boundsMin, boundsMax);

    if (isFixed) {
      return snapToNearest(rawValue, rangeValues);
    }

    return roundContinuousValue(rawValue);
  };

  const updateHandleValue = (handle: RangeHandleId, nextRawValue: number) => {
    const [currentMin, currentMax] = valueRef.current;

    if (isFixed) {
      const nextIndex = findNearestIndex(nextRawValue, rangeValues);
      const minIndex = findNearestIndex(currentMin, rangeValues);
      const maxIndex = findNearestIndex(currentMax, rangeValues);
      const constrainedIndex = constrainFixedHandle(handle, nextIndex, minIndex, maxIndex);

      if (handle === 'min') {
        onChangeRef.current([rangeValues[constrainedIndex], currentMax]);
        return;
      }

      onChangeRef.current([currentMin, rangeValues[constrainedIndex]]);
      return;
    }

    if (handle === 'min') {
      const nextMin = clamp(Math.min(nextRawValue, currentMax), boundsMin, boundsMax);
      onChangeRef.current([nextMin, currentMax]);
      return;
    }

    const nextMax = clamp(Math.max(nextRawValue, currentMin), boundsMin, boundsMax);
    onChangeRef.current([currentMin, nextMax]);
  };

  const { startDragging } = useRangeDrag({
    getValueFromClientX,
    updateHandleValue,
    setDraggingHandle,
    setHoveredHandle,
  });

  const handleKeyDown = (handle: RangeHandleId) => (event: KeyboardEvent<HTMLButtonElement>) => {
    const [currentMin, currentMax] = valueRef.current;
    let nextValue: [number, number] | null = null;

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        nextValue = stepRangeValue(
          handle,
          -1,
          currentMin,
          currentMax,
          boundsMin,
          boundsMax,
          mode,
          rangeValues
        );
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        nextValue = stepRangeValue(
          handle,
          1,
          currentMin,
          currentMax,
          boundsMin,
          boundsMax,
          mode,
          rangeValues
        );
        break;
      case 'Home':
        event.preventDefault();
        nextValue = handle === 'min' ? [boundsMin, currentMax] : [currentMin, currentMin];
        break;
      case 'End':
        event.preventDefault();
        nextValue = handle === 'min' ? [currentMax, currentMax] : [currentMin, boundsMax];
        break;
      default:
        break;
    }

    if (nextValue) {
      onChangeRef.current(nextValue);
    }
  };

  const minPercent = valueToPercent(minValue, boundsMin, boundsMax);
  const maxPercent = valueToPercent(maxValue, boundsMin, boundsMax);
  const handlesOverlap = minValue === maxValue;
  const cursorClass = draggingHandle ? 'range--dragging' : '';
  const handles: RangeHandleId[] = ['min', 'max'];

  return (
    <div className={`range ${cursorClass}`} data-testid="range-component">
      <div className="range__label range__label--min">
        {editableLabels ? (
          <EditableLabel
            value={minValue}
            boundsMin={boundsMin}
            boundsMax={boundsMax}
            otherValue={maxValue}
            isMin
            onCommit={(nextValue) => onChange([nextValue, maxValue])}
          />
        ) : (
          <span>{formatCurrency(minValue)}</span>
        )}
      </div>

      <div className="range__track" ref={trackRef}>
        <div className="range__line" />
        <div
          className="range__line range__line--active"
          style={{
            left: `${minPercent}%`,
            width: `${maxPercent - minPercent}%`,
          }}
        />

        {handles.map((handle) => {
          const handleValue = handle === 'min' ? minValue : maxValue;
          const valueMin = handle === 'min' ? boundsMin : minValue;
          const valueMax = handle === 'min' ? maxValue : boundsMax;

          return (
            <RangeHandle
              key={handle}
              handle={handle}
              percent={valueToPercent(handleValue, boundsMin, boundsMax)}
              value={handleValue}
              valueMin={valueMin}
              valueMax={valueMax}
              isHovered={hoveredHandle === handle}
              isDragging={draggingHandle === handle}
              handlesOverlap={handlesOverlap}
              onPointerDown={startDragging(handle)}
              onPointerEnter={() => setHoveredHandle(handle)}
              onPointerLeave={() => {
                if (draggingHandle !== handle) {
                  setHoveredHandle(null);
                }
              }}
              onKeyDown={handleKeyDown(handle)}
            />
          );
        })}
      </div>

      <div className="range__label range__label--max">
        {editableLabels ? (
          <EditableLabel
            value={maxValue}
            boundsMin={boundsMin}
            boundsMax={boundsMax}
            otherValue={minValue}
            isMin={false}
            onCommit={(nextValue) => onChange([minValue, nextValue])}
          />
        ) : (
          <span>{formatCurrency(maxValue)}</span>
        )}
      </div>
    </div>
  );
}
