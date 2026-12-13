import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TimePicker } from '../index';

describe('TimePicker', () => {
  it('selects hour and minute from the candidate panel', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TimePicker defaultValue="09:30:00" onChange={onChange} />);
    await user.click(screen.getByRole('textbox'));
    await user.click(screen.getAllByRole('button', { name: '10' })[0]!);
    await user.click(screen.getAllByRole('button', { name: '45' })[0]!);
    await user.click(screen.getByRole('button', { name: '确定' }));
    expect(onChange).toHaveBeenCalledWith('10:45:00');
  });
});
