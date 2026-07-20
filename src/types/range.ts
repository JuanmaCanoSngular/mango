export type RangeMode = 'continuous' | 'fixed';

export type RangeHandleId = 'min' | 'max';

export type RangeValue = [number, number];

export type NormalRangeConfig = {
  min: number;
  max: number;
};

export type FixedRangeConfig = {
  rangeValues: number[];
};

export type RangeProps = {
  mode?: RangeMode;
  min?: number;
  max?: number;
  rangeValues?: number[];
  value: RangeValue;
  onChange: (value: RangeValue) => void;
  editableLabels?: boolean;
};
