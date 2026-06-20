import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PinInput } from './PinInput';

describe('PinInput', () => {
  it('fires onComplete once the full PIN is entered', async () => {
    const onComplete = vi.fn();
    render(<PinInput length={4} onComplete={onComplete} autoFocus={false} />);

    const input = screen.getByLabelText('Enter PIN');
    await userEvent.type(input, '1234');

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('ignores non-digit characters', async () => {
    const onComplete = vi.fn();
    render(<PinInput length={4} onComplete={onComplete} autoFocus={false} />);

    const input = screen.getByLabelText('Enter PIN');
    await userEvent.type(input, '12ab34');

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('renders the PIN masked, never as visible text', async () => {
    render(<PinInput length={4} onComplete={vi.fn()} autoFocus={false} />);
    const input = screen.getByLabelText('Enter PIN') as HTMLInputElement;

    // The actual entry field is a password type — digits are never shown.
    expect(input.type).toBe('password');
    await userEvent.type(input, '12');
    expect(screen.queryByText('12')).toBeNull();
  });
});
