import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataGrid, GridColumn, GridColumnGroup } from '../index';

interface Person {
  id: number;
  name: string;
  role: string;
  age: number;
}
const people: Person[] = [
  { id: 1, name: 'Ada', role: 'Engineer', age: 36 },
  { id: 2, name: 'Grace', role: 'Admiral', age: 45 },
];

describe('DataGrid advanced features', () => {
  it('filters rows locally', async () => {
    const user = userEvent.setup();
    render(
      <DataGrid rows={people} rowKey="id" filterable>
        <GridColumn<Person> field="name" title="Name" />
        <GridColumn<Person> field="role" title="Role" />
      </DataGrid>,
    );
    await user.type(screen.getByRole('textbox', { name: 'Filter name' }), 'Grace');
    expect(screen.getByText('Grace')).toBeInTheDocument();
    expect(screen.queryByText('Ada')).not.toBeInTheDocument();
  });

  it('edits a cell and reports the semantic change', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    render(
      <DataGrid rows={people} rowKey="id" editMode="cell" onCellEdit={onCellEdit}>
        <GridColumn<Person> field="name" title="Name" editable />
      </DataGrid>,
    );
    await user.dblClick(screen.getByText('Ada'));
    const editor = screen.getByDisplayValue('Ada');
    await user.clear(editor);
    await user.type(editor, 'Ada Lovelace{Enter}');
    expect(onCellEdit).toHaveBeenCalledWith({
      row: people[0],
      rowIndex: 0,
      field: 'name',
      value: 'Ada Lovelace',
    });
  });

  it('renders grouped column headers', () => {
    render(
      <DataGrid rows={people} rowKey="id">
        <GridColumnGroup title="Personal">
          <GridColumn<Person> field="name" title="Name" />
          <GridColumn<Person> field="age" title="Age" />
        </GridColumnGroup>
        <GridColumn<Person> field="role" title="Role" />
      </DataGrid>,
    );
    expect(screen.getByRole('columnheader', { name: 'Personal' })).toHaveAttribute('colspan', '2');
    expect(screen.getByRole('columnheader', { name: 'Role' })).toHaveAttribute('rowspan', '2');
  });
});
