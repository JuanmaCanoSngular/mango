import {
  clamp,
  constrainFixedHandle,
  findNearestIndex,
  formatCurrency,
  parseCurrencyInput,
  percentToValue,
  roundContinuousValue,
  snapToNearest,
  stepRangeValue,
  valueToPercent,
} from './rangeUtils';

describe('rangeUtils', () => {
  describe('clamp', () => {
    it('keeps values inside bounds', () => {
      expect(clamp(50, 1, 100)).toBe(50);
      expect(clamp(-5, 1, 100)).toBe(1);
      expect(clamp(150, 1, 100)).toBe(100);
    });
  });

  describe('valueToPercent and percentToValue', () => {
    it('converts between value and percent', () => {
      expect(valueToPercent(50, 0, 100)).toBe(50);
      expect(percentToValue(50, 0, 100)).toBe(50);
    });
  });

  describe('roundContinuousValue', () => {
    it('rounds continuous values to integers', () => {
      expect(roundContinuousValue(47.38291)).toBe(47);
      expect(roundContinuousValue(47.6)).toBe(48);
    });
  });

  describe('snapToNearest', () => {
    it('snaps to the closest fixed option', () => {
      const options = [1.99, 5.99, 10.99];
      expect(snapToNearest(4, options)).toBe(5.99);
      expect(snapToNearest(9, options)).toBe(10.99);
    });
  });

  describe('findNearestIndex', () => {
    it('returns the index of the nearest option', () => {
      const options = [1.99, 5.99, 10.99];
      expect(findNearestIndex(6, options)).toBe(1);
      expect(findNearestIndex(1.99, options)).toBe(0);
    });
  });

  describe('formatCurrency', () => {
    it('formats integer and decimal values with euro symbol', () => {
      expect(formatCurrency(1)).toBe('1€');
      expect(formatCurrency(5.99)).toBe('5.99€');
    });
  });

  describe('parseCurrencyInput', () => {
    it('parses numeric and currency strings', () => {
      expect(parseCurrencyInput('10€')).toBe(10);
      expect(parseCurrencyInput('5,99')).toBe(5.99);
      expect(parseCurrencyInput('abc')).toBeNull();
    });
  });

  describe('constrainFixedHandle', () => {
    it('blocks min from going past max and max from going past min', () => {
      expect(constrainFixedHandle('min', 4, 0, 2)).toBe(2);
      expect(constrainFixedHandle('max', 0, 2, 5)).toBe(2);
      expect(constrainFixedHandle('min', 1, 0, 2)).toBe(1);
      expect(constrainFixedHandle('max', 4, 2, 5)).toBe(4);
    });
  });

  describe('stepRangeValue', () => {
    it('steps continuous values by one without crossing', () => {
      expect(stepRangeValue('min', 1, 20, 80, 0, 100, 'continuous', [])).toEqual([21, 80]);
      expect(stepRangeValue('max', -1, 20, 80, 0, 100, 'continuous', [])).toEqual([20, 79]);
      expect(stepRangeValue('min', 1, 80, 80, 0, 100, 'continuous', [])).toEqual([80, 80]);
    });

    it('steps fixed values to neighboring options', () => {
      const options = [1.99, 5.99, 10.99, 30.99];
      expect(stepRangeValue('min', 1, 1.99, 30.99, 1.99, 30.99, 'fixed', options)).toEqual([
        5.99, 30.99,
      ]);
    });
  });
});
