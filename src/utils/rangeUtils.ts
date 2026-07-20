export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function valueToPercent(value: number, min: number, max: number): number {
  if (max === min) {
    return 0;
  }

  return ((value - min) / (max - min)) * 100;
}

export function percentToValue(percent: number, min: number, max: number): number {
  return min + (percent / 100) * (max - min);
}

export function roundContinuousValue(value: number): number {
  return Math.round(value);
}

export function snapToNearest(value: number, options: number[]): number {
  return options.reduce((closest, option) =>
    Math.abs(option - value) < Math.abs(closest - value) ? option : closest
  );
}

export function findNearestIndex(value: number, options: number[]): number {
  let nearestIndex = 0;
  let smallestDistance = Infinity;

  options.forEach((option, index) => {
    const distance = Math.abs(option - value);

    if (distance < smallestDistance) {
      smallestDistance = distance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
}

export function formatCurrency(value: number): string {
  const hasDecimals = !Number.isInteger(value);

  return hasDecimals ? `${value.toFixed(2)}€` : `${value}€`;
}

export function parseCurrencyInput(rawValue: string): number | null {
  const normalized = rawValue.replace(/€/g, '').replace(',', '.').trim();
  const parsed = Number.parseFloat(normalized);

  return Number.isNaN(parsed) ? null : parsed;
}

export function constrainFixedHandle(
  handle: 'min' | 'max',
  nextIndex: number,
  minIndex: number,
  maxIndex: number
): number {
  if (handle === 'min') {
    return Math.min(nextIndex, maxIndex);
  }

  return Math.max(nextIndex, minIndex);
}

export function stepRangeValue(
  handle: 'min' | 'max',
  direction: 1 | -1,
  currentMin: number,
  currentMax: number,
  boundsMin: number,
  boundsMax: number,
  mode: 'continuous' | 'fixed',
  rangeValues: number[]
): [number, number] {
  if (mode === 'fixed') {
    const minIndex = findNearestIndex(currentMin, rangeValues);
    const maxIndex = findNearestIndex(currentMax, rangeValues);
    const currentIndex = handle === 'min' ? minIndex : maxIndex;
    const nextIndex = constrainFixedHandle(handle, currentIndex + direction, minIndex, maxIndex);

    if (handle === 'min') {
      return [rangeValues[nextIndex], currentMax];
    }

    return [currentMin, rangeValues[nextIndex]];
  }

  if (handle === 'min') {
    const nextMin = clamp(currentMin + direction, boundsMin, currentMax);
    return [nextMin, currentMax];
  }

  const nextMax = clamp(currentMax + direction, currentMin, boundsMax);
  return [currentMin, nextMax];
}
