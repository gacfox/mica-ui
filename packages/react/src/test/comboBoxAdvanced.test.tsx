import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComboBox, DataSource, type ComboOption } from '../index';

const options = [
  { value: 'a', label: 'Apple', group: 'Fruit' },
  { value: 'b', label: 'Banana', group: 'Fruit' },
  { value: 'c', label: 'Carrot', group: 'Vegetable' },
];

describe('ComboBox advanced behavior', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders option groups', async () => {
    const user = userEvent.setup();
    render(<ComboBox options={options} groupField="group" groupPosition="sticky" />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByText('Fruit')).toHaveClass('mica-combo__group is-sticky');
    expect(screen.getByText('Vegetable')).toBeInTheDocument();
  });

  it('falls back to the selected value when limitToList rejects free text', async () => {
    const user = userEvent.setup();
    render(<ComboBox options={options} defaultValue="a" limitToList />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'not-an-option');
    await user.tab();
    expect(input).toHaveValue('Apple');
  });

  it('debounces remote search', async () => {
    const user = userEvent.setup();
    const load = vi.fn(async () => ({ rows: options, total: options.length }));
    const source = new DataSource<ComboOption>({ load });
    render(<ComboBox dataSource={source} searchDelay={200} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'a');
    expect(load).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(load).toHaveBeenCalledTimes(2));
  });

  it('shows remote errors separately from empty options', async () => {
    const user = userEvent.setup();
    const source = new DataSource<ComboOption>({
      load: async () => {
        throw new Error('Offline');
      },
    });
    render(<ComboBox dataSource={source} errorText="Failed to load" />);
    await user.click(screen.getByRole('combobox'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load');
  });

  it('summarizes multiple selected values', () => {
    render(
      <ComboBox options={options} multiple defaultValue={['a', 'b', 'c']} maxSelectedLabels={2} />,
    );
    expect(screen.getByRole('combobox')).toHaveValue('已选 3 项');
  });
});
