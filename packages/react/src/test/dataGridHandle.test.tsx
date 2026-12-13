import { createRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataGrid, GridColumn, type DataGridHandle } from '../index';

describe('DataGridHandle and selection', () => {
  it('starts and cancels row editing through the handle', async () => {
    const ref = createRef<DataGridHandle>();
    render(
      <DataGrid ref={ref} rows={[{ id: 1, name: 'Ada' }]} rowKey="id" editMode="row">
        <GridColumn field="name" title="Name" editable />
      </DataGrid>,
    );
    ref.current?.beginEdit(1);
    expect(await screen.findByDisplayValue('Ada')).toBeInTheDocument();
    ref.current?.cancelEdit();
    await waitFor(() => expect(screen.queryByDisplayValue('Ada')).not.toBeInTheDocument());
  });

  it('scrolls to a row by key', () => {
    const ref = createRef<DataGridHandle>();
    render(
      <DataGrid ref={ref} rows={[{ id: 1, name: 'Ada' }]} rowKey="id" virtualScroll>
        <GridColumn field="name" title="Name" />
      </DataGrid>,
    );
    const scroll = document.querySelector('.mica-grid__scroll') as HTMLElement & {
      scrollTo: ReturnType<typeof vi.fn>;
    };
    scroll.scrollTo = vi.fn() as unknown as typeof scroll.scrollTo;
    ref.current?.scrollToRow(1);
    expect(scroll.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('separates selection and checking', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const onCheckedKeysChange = vi.fn();
    render(
      <DataGrid
        rows={[{ id: 1, name: 'Ada' }]}
        rowKey="id"
        selectionMode="multiple"
        checkOnSelect={false}
        selectOnCheck={false}
        onSelectionChange={onSelectionChange}
        onCheckedKeysChange={onCheckedKeysChange}
      >
        <GridColumn field="name" title="Name" />
      </DataGrid>,
    );
    await user.click(screen.getByText('Ada'));
    expect(onSelectionChange).toHaveBeenCalledWith([1], [{ id: 1, name: 'Ada' }]);
    expect(onCheckedKeysChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('checkbox', { name: 'Select row' }));
    expect(onCheckedKeysChange).toHaveBeenCalledWith([1], [{ id: 1, name: 'Ada' }]);
  });

  it('supports selection interception', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <DataGrid
        rows={[{ id: 1, name: 'Ada' }]}
        rowKey="id"
        selectionMode="single"
        onBeforeSelect={() => false}
        onSelectionChange={onSelectionChange}
      >
        <GridColumn field="name" title="Name" />
      </DataGrid>,
    );
    await user.click(screen.getByText('Ada'));
    expect(onSelectionChange).not.toHaveBeenCalled();
  });
});
