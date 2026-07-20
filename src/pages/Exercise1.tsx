import Range from '../components/Range';
import useRangeExercise from '../hooks/useRangeExercise';
import { fetchNormalRangeConfig } from '../services/rangeService';
import type { NormalRangeConfig, RangeValue } from '../types/range';

function getInitialValue(data: NormalRangeConfig): RangeValue {
  return [data.min, data.max];
}

export default function Exercise1() {
  const { config, value, setValue, error, isLoading } = useRangeExercise(
    fetchNormalRangeConfig,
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
      <h1>Exercise 1 — Normal Range</h1>
      <Range
        mode="continuous"
        min={config.min}
        max={config.max}
        value={value}
        onChange={(nextValue) => setValue(nextValue)}
        editableLabels
      />
    </main>
  );
}
