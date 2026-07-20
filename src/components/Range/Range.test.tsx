import { vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RangeValue } from '../../types/range';
import Range from './index';

function mockTrackRect(track: HTMLElement) {
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    width: 100,
    top: 0,
    height: 32,
    right: 100,
    bottom: 32,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect);
}

function dispatchPointerMove(clientX: number) {
  const event = new Event('pointermove', { bubbles: true });
  Object.defineProperty(event, 'clientX', { value: clientX });
  window.dispatchEvent(event);
}

describe('Range', () => {
  it('renders labels and custom handles instead of native input range', () => {
    render(<Range mode="continuous" min={1} max={100} value={[10, 90]} onChange={vi.fn()} />);

    expect(screen.getByText('10€')).toBeInTheDocument();
    expect(screen.getByText('90€')).toBeInTheDocument();
    expect(document.querySelector('input[type="range"]')).not.toBeInTheDocument();
    expect(screen.getAllByRole('slider', { name: /handle/i })).toHaveLength(2);
    expect(screen.getByRole('slider', { name: 'Minimum handle' })).toHaveAttribute(
      'aria-valuenow',
      '10'
    );
  });

  it('shows editable labels only when editableLabels is enabled', () => {
    const { rerender } = render(
      <Range
        mode="continuous"
        min={1}
        max={100}
        value={[10, 90]}
        onChange={vi.fn()}
        editableLabels
      />
    );

    expect(screen.getByRole('button', { name: 'Minimum value' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Maximum value' })).toBeInTheDocument();

    rerender(
      <Range
        mode="fixed"
        rangeValues={[1.99, 5.99, 10.99]}
        value={[1.99, 10.99]}
        onChange={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: 'Minimum value' })).not.toBeInTheDocument();
    expect(screen.getByText('1.99€')).toBeInTheDocument();
  });

  it('updates min value from editable label without crossing max', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Range
        mode="continuous"
        min={1}
        max={100}
        value={[10, 90]}
        onChange={onChange}
        editableLabels
      />
    );

    await user.click(screen.getByRole('button', { name: 'Minimum value' }));
    const input = screen.getByRole('textbox', { name: 'Minimum value' });
    await user.clear(input);
    await user.type(input, '95');
    fireEvent.blur(input);

    expect(onChange).toHaveBeenCalledWith([90, 90]);
  });

  it('keeps both handles visible when min and max are equal', () => {
    render(
      <Range
        mode="continuous"
        min={1}
        max={100}
        value={[90, 90] as RangeValue}
        onChange={vi.fn()}
      />
    );

    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });
    const maxHandle = screen.getByRole('slider', { name: 'Maximum handle' });

    expect(minHandle).toBeVisible();
    expect(maxHandle).toBeVisible();
    expect(minHandle).toHaveClass('range__handle--overlap');
    expect(maxHandle).toHaveClass('range__handle--overlap');
    expect(minHandle.style.transform).toContain('-6px');
    expect(maxHandle.style.transform).toContain('6px');
  });

  it('clamps edited values to global bounds', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Range
        mode="continuous"
        min={1}
        max={100}
        value={[10, 90]}
        onChange={onChange}
        editableLabels
      />
    );

    await user.click(screen.getByRole('button', { name: 'Maximum value' }));
    const input = screen.getByRole('textbox', { name: 'Maximum value' });
    await user.clear(input);
    await user.type(input, '500');
    fireEvent.blur(input);

    expect(onChange).toHaveBeenCalledWith([10, 100]);
  });

  it('applies hover class to handles', () => {
    render(<Range mode="continuous" min={1} max={100} value={[10, 90]} onChange={vi.fn()} />);

    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });
    fireEvent.pointerEnter(minHandle);

    expect(minHandle).toHaveClass('range__handle--hover');
  });

  it('sets dragging cursor state while dragging', () => {
    render(<Range mode="continuous" min={1} max={100} value={[10, 90]} onChange={vi.fn()} />);

    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });
    fireEvent.pointerDown(minHandle);

    expect(screen.getByTestId('range-component')).toHaveClass('range--dragging');
    expect(minHandle).toHaveClass('range__handle--dragging');
  });

  it('updates values on drag without crossing handles', () => {
    const onChange = vi.fn();

    render(<Range mode="continuous" min={0} max={100} value={[20, 80]} onChange={onChange} />);

    const track = screen
      .getByTestId('range-component')
      .querySelector('.range__track') as HTMLElement;
    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });

    mockTrackRect(track);

    fireEvent.pointerDown(minHandle);
    dispatchPointerMove(95);

    expect(onChange).toHaveBeenCalled();
    const lastCall = onChange.mock.calls.at(-1)![0];
    expect(lastCall[0]).toBeLessThanOrEqual(lastCall[1]);
    expect(lastCall[0]).toBe(80);
    expect(Number.isInteger(lastCall[0])).toBe(true);
  });

  it('rounds continuous drag values to integers', () => {
    const onChange = vi.fn();

    render(<Range mode="continuous" min={0} max={100} value={[20, 80]} onChange={onChange} />);

    const track = screen
      .getByTestId('range-component')
      .querySelector('.range__track') as HTMLElement;
    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });

    mockTrackRect(track);

    fireEvent.pointerDown(minHandle);
    dispatchPointerMove(47.3);

    const [nextMin] = onChange.mock.calls.at(-1)![0];
    expect(nextMin).toBe(47);
  });

  it('snaps to fixed values in fixed mode', () => {
    const onChange = vi.fn();
    const rangeValues = [1.99, 5.99, 10.99, 30.99, 50.99, 70.99];

    render(
      <Range mode="fixed" rangeValues={rangeValues} value={[1.99, 70.99]} onChange={onChange} />
    );

    const track = screen
      .getByTestId('range-component')
      .querySelector('.range__track') as HTMLElement;
    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });

    mockTrackRect(track);

    fireEvent.pointerDown(minHandle);
    dispatchPointerMove(40);

    expect(onChange).toHaveBeenCalled();
    const [nextMin, nextMax] = onChange.mock.calls.at(-1)![0];
    expect(rangeValues).toContain(nextMin);
    expect(rangeValues).toContain(nextMax);
    expect(nextMin).toBeLessThanOrEqual(nextMax);
  });

  it('blocks fixed min handle from crossing max handle', () => {
    const onChange = vi.fn();
    const rangeValues = [1.99, 5.99, 10.99, 30.99, 50.99, 70.99];

    render(
      <Range mode="fixed" rangeValues={rangeValues} value={[5.99, 30.99]} onChange={onChange} />
    );

    const track = screen
      .getByTestId('range-component')
      .querySelector('.range__track') as HTMLElement;
    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });

    mockTrackRect(track);

    fireEvent.pointerDown(minHandle);
    dispatchPointerMove(100);

    const [nextMin, nextMax] = onChange.mock.calls.at(-1)![0];
    expect(nextMin).toBe(30.99);
    expect(nextMax).toBe(30.99);
  });

  it('uses live values while dragging so handles stay blocked', () => {
    let currentValue: RangeValue = [20, 80];
    const onChange = vi.fn((nextValue) => {
      currentValue = nextValue;
    });

    const { rerender } = render(
      <Range mode="continuous" min={0} max={100} value={currentValue} onChange={onChange} />
    );

    const track = screen
      .getByTestId('range-component')
      .querySelector('.range__track') as HTMLElement;
    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });

    mockTrackRect(track);

    fireEvent.pointerDown(minHandle);
    dispatchPointerMove(50);
    rerender(
      <Range mode="continuous" min={0} max={100} value={currentValue} onChange={onChange} />
    );
    dispatchPointerMove(90);

    const lastCall = onChange.mock.calls.at(-1)![0];
    expect(lastCall[0]).toBe(80);
    expect(lastCall[1]).toBe(80);
  });

  it('moves continuous handle with keyboard arrows', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<Range mode="continuous" min={0} max={100} value={[20, 80]} onChange={onChange} />);

    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });
    minHandle.focus();
    await user.keyboard('{ArrowRight}');

    expect(onChange).toHaveBeenCalledWith([21, 80]);
  });

  it('exposes accessible slider values', () => {
    render(<Range mode="continuous" min={1} max={100} value={[10, 90]} onChange={vi.fn()} />);

    const minHandle = screen.getByRole('slider', { name: 'Minimum handle' });
    expect(minHandle).toHaveAttribute('aria-valuemin', '1');
    expect(minHandle).toHaveAttribute('aria-valuemax', '90');
    expect(minHandle).toHaveAttribute('aria-valuenow', '10');
  });
});
