import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NumberBox } from '../index';

describe('NumberBox advanced formatting', () => {
  it('formats grouped numbers and affixes', async () => {
    const user = userEvent.setup();
    render(<NumberBox defaultValue={1234.5} precision={2} prefix="¥" suffix="USD" />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('1,234.50');
    expect(screen.getByText('¥')).toBeInTheDocument();
    expect(screen.getByText('USD')).toBeInTheDocument();
    await user.click(input);
    await user.tab();
    expect(input).toHaveValue('1,234.50');
  });

  it('allows stepping when editable is false', async () => {
    const user = userEvent.setup();
    const onSpinUp = vi.fn();
    render(<NumberBox defaultValue={2} editable={false} onSpinUp={onSpinUp} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('readonly');
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(onSpinUp).toHaveBeenCalledWith(3);
    expect(screen.getByRole('textbox')).toHaveValue('3');
  });

  it('supports custom formatter and parser', () => {
    render(
      <NumberBox
        defaultValue={2}
        formatter={(value) => `${value} GB`}
        parser={(text) => Number.parseInt(text, 10) || null}
      />,
    );
    expect(screen.getByRole('textbox')).toHaveValue('2 GB');
  });

  it('filters keyboard input', async () => {
    const user = userEvent.setup();
    render(<NumberBox filter={(event) => !/[a-z]/i.test(event.key)} />);
    const input = screen.getByRole('textbox');
    await user.type(input, 'a1');
    expect(input).toHaveValue('1');
  });
});
