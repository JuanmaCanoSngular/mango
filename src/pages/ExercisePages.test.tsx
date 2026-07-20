import { vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FIXED_RANGE_CONFIG, NORMAL_RANGE_CONFIG } from '../mocks/rangeMocks';
import { fetchFixedRangeConfig, fetchNormalRangeConfig } from '../services/rangeService';
import Exercise1 from './Exercise1';
import Exercise2 from './Exercise2';

vi.mock('../services/rangeService');

const mockedFetchNormalRangeConfig = vi.mocked(fetchNormalRangeConfig);
const mockedFetchFixedRangeConfig = vi.mocked(fetchFixedRangeConfig);

describe('Exercise pages', () => {
  it('loads exercise 1 data from the mocked service', async () => {
    mockedFetchNormalRangeConfig.mockResolvedValue(NORMAL_RANGE_CONFIG);

    render(
      <MemoryRouter>
        <Exercise1 />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Exercise 1 — Normal Range')).toBeInTheDocument();
    });

    expect(screen.getByText('1€')).toBeInTheDocument();
    expect(screen.getByText('100€')).toBeInTheDocument();
  });

  it('shows an error when exercise 1 service fails', async () => {
    mockedFetchNormalRangeConfig.mockRejectedValue(
      new Error('Failed to fetch normal range configuration')
    );

    render(
      <MemoryRouter>
        <Exercise1 />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Failed to fetch normal range configuration'
      );
    });
  });

  it('loads exercise 2 data from the mocked service', async () => {
    mockedFetchFixedRangeConfig.mockResolvedValue(FIXED_RANGE_CONFIG);

    render(
      <MemoryRouter>
        <Exercise2 />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Exercise 2 — Fixed Values Range')).toBeInTheDocument();
    });

    expect(screen.getByText('1.99€')).toBeInTheDocument();
    expect(screen.getByText('70.99€')).toBeInTheDocument();
  });

  it('shows an error when exercise 2 service fails', async () => {
    mockedFetchFixedRangeConfig.mockRejectedValue(
      new Error('Failed to fetch fixed range configuration')
    );

    render(
      <MemoryRouter>
        <Exercise2 />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Failed to fetch fixed range configuration'
      );
    });
  });
});
