import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { RangeValue } from '../types/range';

type UseRangeExerciseResult<TConfig> = {
  config: TConfig | null;
  value: RangeValue | null;
  setValue: Dispatch<SetStateAction<RangeValue | null>>;
  error: string | null;
  isLoading: boolean;
};

export default function useRangeExercise<TConfig>(
  fetchConfig: () => Promise<TConfig>,
  getInitialValue: (data: TConfig) => RangeValue
): UseRangeExerciseResult<TConfig> {
  const [config, setConfig] = useState<TConfig | null>(null);
  const [value, setValue] = useState<RangeValue | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchConfig()
      .then((data) => {
        if (cancelled) {
          return;
        }

        setConfig(data);
        setValue(getInitialValue(data));
      })
      .catch((fetchError: Error) => {
        if (cancelled) {
          return;
        }

        setError(fetchError.message);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchConfig, getInitialValue]);

  return {
    config,
    value,
    setValue,
    error,
    isLoading: !error && !config,
  };
}
