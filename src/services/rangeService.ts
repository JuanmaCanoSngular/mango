import type { FixedRangeConfig, NormalRangeConfig } from '../types/range';

const API_BASE_URL = '/api';

export async function fetchNormalRangeConfig(): Promise<NormalRangeConfig> {
  const response = await fetch(`${API_BASE_URL}/exercise1`);

  if (!response.ok) {
    throw new Error('Failed to fetch normal range configuration');
  }

  return response.json() as Promise<NormalRangeConfig>;
}

export async function fetchFixedRangeConfig(): Promise<FixedRangeConfig> {
  const response = await fetch(`${API_BASE_URL}/exercise2`);

  if (!response.ok) {
    throw new Error('Failed to fetch fixed range configuration');
  }

  return response.json() as Promise<FixedRangeConfig>;
}
