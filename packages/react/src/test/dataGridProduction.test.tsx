import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataGrid, DataSource, EditableRowsStore, GridColumn, GridColumnGroup } from '../index';

interface Person {
  id: number;
  name: string;
  age: number;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

const people: Person[] = [
  { id: 1, name: 'Ada', age: 36 },
  { id: 2, name: 'Grace', age: 45 },
];

describe('DataGrid production editing', () => {
  it('edits a row as a draft and saves only on confirmation', async () => {
    const user = userEvent.setup();
    const onRowEdit = vi.fn();
    render(
      <DataGrid rows={people} rowKey="id" editMode="row" onRowEdit={onRowEdit}>
        <GridColumn<Person> field="name" title="Name" editable />
        <GridColumn<Person> field="age" title="Age" editable />
      </DataGrid>,
    );
    await user.click(screen.getAllByRole('button', { name: '编辑' })[0]!);
    const nameInput = screen.getByDisplayValue('Ada');
    await user.clear(nameInput);
    await user.type(nameInput, 'Ada Lovelace');
    expect(people[0]?.name).toBe('Ada');
    await user.click(screen.getByRole('button', { name: '保存' }));
    expect(onRowEdit).toHaveBeenCalledWith({ id: 1, name: 'Ada Lovelace', age: 36 }, 0);
  });

  it('validates a row before saving and cancels cleanly', async () => {
    const user = userEvent.setup();
    const onRowEditCancel = vi.fn();
    render(
      <DataGrid
        rows={people}
        rowKey="id"
        editMode="row"
        onRowEditValidate={(row) => (row.name ? true : 'Name is required')}
        onRowEditCancel={onRowEditCancel}
      >
        <GridColumn<Person> field="name" title="Name" editable />
      </DataGrid>,
    );
    await user.click(screen.getAllByRole('button', { name: '编辑' })[0]!);
    const input = screen.getByDisplayValue('Ada');
    await user.clear(input);
    await user.click(screen.getByRole('button', { name: '保存' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Name is required');
    await user.click(screen.getByRole('button', { name: '取消' }));
    expect(onRowEditCancel).toHaveBeenCalledWith(people[0], 0);
    expect(screen.queryByDisplayValue('Ada')).not.toBeInTheDocument();
  });

  it('commits edits to EditableRowsStore', async () => {
    const user = userEvent.setup();
    const store = new EditableRowsStore<Person>('id', people);
    render(
      <DataGrid editableRows={store} rowKey="id" editMode="row">
        <GridColumn<Person> field="name" title="Name" editable />
      </DataGrid>,
    );
    await user.click(screen.getAllByRole('button', { name: '编辑' })[0]!);
    const input = screen.getByDisplayValue('Ada');
    await user.clear(input);
    await user.type(input, 'Updated');
    await user.click(screen.getByRole('button', { name: '保存' }));
    await waitFor(() => expect(store.getSnapshot().changes.updated[0]?.name).toBe('Updated'));
  });

  it('loads remote rows into an editable working set', async () => {
    const store = new EditableRowsStore<Person>('id', []);
    const source = new DataSource<Person>({
      load: async () => ({ rows: people, total: people.length }),
    });
    render(
      <DataGrid editableRows={store} dataSource={source} rowKey="id">
        <GridColumn<Person> field="name" title="Name" />
      </DataGrid>,
    );
    expect(await screen.findByText('Ada')).toBeInTheDocument();
    await waitFor(() => expect(store.getSnapshot().rows).toHaveLength(2));
    store.updateRow(1, { name: 'Ada Lovelace' });
    expect(store.getSnapshot().changes.updated).toEqual([{ id: 1, name: 'Ada Lovelace', age: 36 }]);
  });

  it('renders row numbers, toolbar and footer rows', () => {
    render(
      <DataGrid
        rows={people}
        rowKey="id"
        rowNumbers
        toolbar={<span>Grid tools</span>}
        footerRows={[{ age: 81 }]}
      >
        <GridColumn<Person> field="name" title="Name" />
        <GridColumn<Person> field="age" title="Age" />
      </DataGrid>,
    );
    expect(screen.getByText('Grid tools')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('81')).toBeInTheDocument();
  });

  it('resizes columns with pointer events', () => {
    const onColumnWidthChange = vi.fn();
    render(
      <DataGrid rows={people} rowKey="id" onColumnWidthChange={onColumnWidthChange}>
        <GridColumn<Person> field="name" title="Name" width={100} resizable />
      </DataGrid>,
    );
    const handle = document.querySelector('.mica-grid__resize-handle') as HTMLElement;
    Object.assign(handle, {
      setPointerCapture: vi.fn(),
      releasePointerCapture: vi.fn(),
      hasPointerCapture: () => true,
    });
    fireEvent.pointerDown(handle, { pointerId: 1, clientX: 100, button: 0 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 130 });
    fireEvent.pointerUp(handle, { pointerId: 1 });
    expect(onColumnWidthChange).toHaveBeenCalledWith('name', 130);
    expect(document.querySelector('col')?.style.width).toBe('130px');
  });

  it('supports hidden columns and multi-column sorting', async () => {
    const user = userEvent.setup();
    const rows = [
      { id: 1, name: 'B-10', department: 'B', age: 10 },
      { id: 2, name: 'A-30', department: 'A', age: 30 },
      { id: 3, name: 'A-20', department: 'A', age: 20 },
    ];
    render(
      <DataGrid rows={rows} rowKey="id" multiSort>
        <GridColumn field="department" title="Department" sortable />
        <GridColumn field="age" title="Age" sortable />
        <GridColumn field="name" title="Name" hidden />
      </DataGrid>,
    );
    expect(screen.queryByText('Name')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Department' }));
    await user.click(screen.getByRole('button', { name: 'Age' }));
    await user.click(screen.getByRole('button', { name: 'Age' }));
    const cells = document.querySelectorAll('tbody tr');
    expect(cells[0]).toHaveTextContent('A30');
    expect(cells[1]).toHaveTextContent('A20');
    expect(cells[2]).toHaveTextContent('B10');
  });

  it('fits flexible columns to the measured container width', async () => {
    let resizeCallback: () => void = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resizeCallback = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    render(
      <DataGrid rows={people} rowKey="id" fitColumns style={{ width: 400 }}>
        <GridColumn<Person> field="name" title="Name" />
        <GridColumn<Person> field="age" title="Age" />
      </DataGrid>,
    );
    const viewport = document.querySelector('.mica-grid__scroll') as HTMLElement;
    Object.defineProperty(viewport, 'clientWidth', { configurable: true, value: 400 });
    resizeCallback();
    const columns = document.querySelectorAll('col');
    await waitFor(() => {
      expect(columns[0]?.style.width).toBe('200px');
      expect(columns[1]?.style.width).toBe('200px');
    });
  });

  it('groups rows and expands detail rows', async () => {
    const user = userEvent.setup();
    const rows = [
      { id: 1, name: 'A1', department: 'A' },
      { id: 2, name: 'A2', department: 'A' },
      { id: 3, name: 'B1', department: 'B' },
    ];
    render(
      <DataGrid
        rows={rows}
        rowKey="id"
        groupField="department"
        renderDetail={(row) => <span>Details for {row.name}</span>}
      >
        <GridColumn field="name" title="Name" />
        <GridColumn field="department" title="Department" />
      </DataGrid>,
    );
    await user.click(screen.getAllByRole('button', { name: 'Expand detail' })[0]!);
    expect(screen.getByText('Details for A1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /A \(2\)/ }));
    expect(screen.getByRole('button', { name: /A \(2\)/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.queryByText('A1')).not.toBeInTheDocument();
    expect(screen.queryByText('A2')).not.toBeInTheDocument();
    expect(screen.getByText('B1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /A \(2\)/ }));
    expect(screen.getByText('A1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /A \(2\)/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('toggles column visibility from the settings menu', async () => {
    const user = userEvent.setup();
    const onColumnVisibilityChange = vi.fn();
    render(
      <DataGrid
        rows={people}
        rowKey="id"
        columnSettings
        onColumnVisibilityChange={onColumnVisibilityChange}
      >
        <GridColumn<Person> field="name" title="Name" />
        <GridColumn<Person> field="age" title="Age" />
      </DataGrid>,
    );
    await user.click(screen.getByRole('button', { name: '列设置' }));
    await user.click(screen.getByRole('checkbox', { name: 'Age' }));
    expect(onColumnVisibilityChange).toHaveBeenCalledWith({ age: false });
    expect(screen.queryByRole('columnheader', { name: 'Age' })).not.toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
  });

  it('aligns grouped header rows and filters with utility columns', () => {
    const { container } = render(
      <DataGrid
        rows={people}
        rowKey="id"
        rowNumbers
        selectionMode="multiple"
        filterable
        renderDetail={(row) => <span>Details for {row.name}</span>}
        footerRows={[{ age: 81 }]}
      >
        <GridColumnGroup title="Profile">
          <GridColumn<Person> field="name" title="Name" />
          <GridColumn<Person> field="age" title="Age" />
        </GridColumnGroup>
        <GridColumn<Person> field="id" title="ID" />
      </DataGrid>,
    );

    const headerRows = container.querySelectorAll('thead tr');
    expect(headerRows[0]?.children).toHaveLength(5);
    expect(headerRows[1]?.children).toHaveLength(4);
    expect(headerRows[1]?.children[0]).toBeEmptyDOMElement();
    expect(headerRows[1]?.children[1]).toBeEmptyDOMElement();
    expect(headerRows[1]?.children[2]).toHaveTextContent('Name');
    expect(headerRows[1]?.children[3]).toHaveTextContent('Age');

    const filterCells = container.querySelectorAll('.mica-grid__filters > th');
    expect(filterCells).toHaveLength(6);
    expect(filterCells[0]?.querySelector('input')).toBeNull();
    expect(filterCells[1]?.querySelector('input')).toBeNull();
    expect(filterCells[2]?.querySelector('input')).toBeNull();
    expect(filterCells[3]?.querySelector('input')).toHaveAttribute('aria-label', 'Filter name');
    expect(filterCells[4]?.querySelector('input')).toHaveAttribute('aria-label', 'Filter age');
    expect(filterCells[5]?.querySelector('input')).toHaveAttribute('aria-label', 'Filter id');
  });

  it('fires row and header context menu events', () => {
    const onRowContextMenu = vi.fn();
    const onHeaderContextMenu = vi.fn();
    render(
      <DataGrid
        rows={people}
        rowKey="id"
        onRowContextMenu={onRowContextMenu}
        onHeaderContextMenu={onHeaderContextMenu}
      >
        <GridColumn<Person> field="name" title="Name" />
      </DataGrid>,
    );
    fireEvent.contextMenu(screen.getByText('Ada'));
    expect(onRowContextMenu).toHaveBeenCalledWith(expect.anything(), people[0], 0);
    fireEvent.contextMenu(screen.getByText('Name'));
    expect(onHeaderContextMenu).toHaveBeenCalledWith(expect.anything(), 'name');
  });
});
