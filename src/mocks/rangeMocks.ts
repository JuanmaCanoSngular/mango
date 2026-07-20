import type { FixedRangeConfig, NormalRangeConfig } from '../types/range';
import data from './data.json';

export const NORMAL_RANGE_CONFIG: NormalRangeConfig = data.normal;

export const FIXED_RANGE_VALUES: number[] = data.fixedValues;

export const FIXED_RANGE_CONFIG: FixedRangeConfig = {
  rangeValues: FIXED_RANGE_VALUES,
};
