import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PropertyGrid, type PropertyGridRow } from '../index';

describe('PropertyGrid', () => {
  it('edits property values and updates rows', async () => {
    const user = userEvent.setup();
    const onRowsChange = vi.fn();
    const rows: PropertyGridRow[] = [{ name: 'Theme', value: 'classic', group: 'Appearance' }];
    render(<PropertyGrid rows={rows} onRowsChange={onRowsChange} />);
    await user.dblClick(screen.getByText('classic'));
    const input = screen.getByDisplayValue('classic');
    await user.clear(input);
    await user.type(input, 'ink-black');
    await user.tab();
    await waitFor(() =>
      expect(onRowsChange).toHaveBeenCalledWith([
        { name: 'Theme', value: 'ink-black', group: 'Appearance' },
      ]),
    );
    expect(screen.getByText('Appearance (1)')).toBeInTheDocument();
  });
});
