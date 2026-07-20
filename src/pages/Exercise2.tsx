import Range from '../components/Range';
import useRangeExercise from '../hooks/useRangeExercise';
import { fetchFixedRangeConfig } from '../services/rangeService';
import type { FixedRangeConfig, RangeValue } from '../types/range';

function getInitialValue(data: FixedRangeConfig): RangeValue {
  return [data.rangeValues[0], data.rangeValues[data.rangeValues.length - 1]];
}

export default function Exercise2() {
  const { config, value, setValue, error, isLoading } = useRangeExercise(
    fetchFixedRangeConfig,
    getInitialValue
  );

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (isLoading || !config || !value) {
    return <p>Loading range...</p>;
  }

  return (
    <main className="page">
      <h1>Exercise 2 — Fixed Values Range</h1>
      <Range
        mode="fixed"
        rangeValues={config.rangeValues}
        value={value}
        onChange={(nextValue) => setValue(nextValue)}
      />
    </main>
  );
}
