import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Calendar, MaskedBox, TagBox, TimeSpinner, VirtualScroll } from '../index';

describe('Date and time controls', () => {
  it('selects a calendar date', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Calendar defaultMonth={new Date(2024, 0, 1)} onChange={onChange} />);
    await user.click(screen.getByRole('gridcell', { name: '15' }));
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 0, 15));
  });

  it('steps time and clamps to the maximum', async () => {
    const user = userEvent.setup();
    render(<TimeSpinner aria-label="Time" defaultValue="23:59:00" step={60} />);
    await user.click(screen.getByRole('button', { name: 'Increase time' }));
    expect(screen.getByRole('textbox', { name: 'Time' })).toHaveValue('23:59:59');
  });
});

describe('MaskedBox and TagBox', () => {
  it('applies a numeric mask', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MaskedBox aria-label="Phone" mask="000-0000" onChange={onChange} />);
    await user.type(screen.getByRole('textbox', { name: 'Phone' }), '1234567');
    expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveValue('123-4567');
    expect(onChange).toHaveBeenLastCalledWith('123-4567', '1234567');
  });

  it('adds and removes tags', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <TagBox
        options={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ]}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Alpha' }));
    expect(onChange).toHaveBeenCalledWith(['a']);
    await user.click(screen.getByRole('button', { name: 'Remove Alpha' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});

describe('VirtualScroll', () => {
  it('renders only the visible window and updates on scroll', () => {
    const items = Array.from({ length: 1000 }, (_, index) => ({ id: index, name: `Row ${index}` }));
    render(
      <VirtualScroll
        data-testid="virtual"
        items={items}
        itemHeight={30}
        height={120}
        overscan={0}
        rowKey="id"
      >
        {(item) => item.name}
      </VirtualScroll>,
    );
    expect(screen.getByText('Row 0')).toBeInTheDocument();
    expect(screen.queryByText('Row 500')).not.toBeInTheDocument();
    const viewport = screen.getByTestId('virtual');
    viewport.scrollTop = 3000;
    fireEvent.scroll(viewport);
    expect(screen.getByText('Row 100')).toBeInTheDocument();
    expect(screen.queryByText('Row 0')).not.toBeInTheDocument();
  });
});
