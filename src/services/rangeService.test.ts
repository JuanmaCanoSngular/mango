import { beforeEach, vi } from 'vitest';
import { FIXED_RANGE_CONFIG, NORMAL_RANGE_CONFIG } from '../mocks/rangeMocks';
import { fetchFixedRangeConfig, fetchNormalRangeConfig } from './rangeService';

describe('rangeService', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it('fetches normal range configuration', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => NORMAL_RANGE_CONFIG,
    });

    await expect(fetchNormalRangeConfig()).resolves.toEqual(NORMAL_RANGE_CONFIG);
    expect(fetchMock).toHaveBeenCalledWith('/api/exercise1');
  });

  it('fetches fixed range configuration', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => FIXED_RANGE_CONFIG,
    });

    await expect(fetchFixedRangeConfig()).resolves.toEqual(FIXED_RANGE_CONFIG);
    expect(fetchMock).toHaveBeenCalledWith('/api/exercise2');
  });

  it('throws when the normal range request fails', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });

    await expect(fetchNormalRangeConfig()).rejects.toThrow(
      'Failed to fetch normal range configuration'
    );
  });

  it('throws when the fixed range request fails', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });

    await expect(fetchFixedRangeConfig()).rejects.toThrow(
      'Failed to fetch fixed range configuration'
    );
  });
});
