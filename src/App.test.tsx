import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from './App';

vi.mock('./services/rangeService', () => ({
  fetchNormalRangeConfig: vi.fn(() => Promise.resolve({ min: 1, max: 100 })),
  fetchFixedRangeConfig: vi.fn(() =>
    Promise.resolve({ rangeValues: [1.99, 5.99, 10.99, 30.99, 50.99, 70.99] })
  ),
}));

describe('App', () => {
  it('renders navigation between exercises', async () => {
    render(
      <MemoryRouter initialEntries={['/exercise1']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole('navigation', { name: 'Exercises' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Exercise 1' })).toHaveAttribute('href', '/exercise1');
    expect(screen.getByRole('link', { name: 'Exercise 2' })).toHaveAttribute('href', '/exercise2');

    await waitFor(() => {
      expect(screen.getByText('Exercise 1 — Normal Range')).toBeInTheDocument();
    });
  });
});
