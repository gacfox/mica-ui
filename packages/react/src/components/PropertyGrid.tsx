import type { Key, ReactNode } from 'react';
import { DataGrid, GridColumn, type DataGridProps, type GridEditorProps } from './DataGrid';
import { TextBox } from './TextBox';
import { NumberBox } from './NumberBox';
import { CheckBox } from './CheckBox';
import { ComboBox, type ComboOption } from './ComboBox';
import { DateBox } from './DateBox';
import { useControllableState } from '../internal/utils';

export interface PropertyEditor {
  type: 'text' | 'number' | 'checkbox' | 'combo' | 'date';
  options?: ComboOption[];
}

export interface PropertyGridRow {
  name: string;
  value: unknown;
  group?: string;
  editor?: PropertyEditor | ((props: GridEditorProps<PropertyGridRow>) => ReactNode);
}

export interface PropertyGridProps<T extends PropertyGridRow = PropertyGridRow> extends Omit<
  DataGridProps<T>,
  'rows' | 'children' | 'rowKey' | 'columns' | 'editMode' | 'groupField' | 'renderGroup'
> {
  rows?: T[];
  defaultRows?: T[];
  onRowsChange?: (rows: T[]) => void;
  rowKey?: keyof T | ((row: T) => Key);
  showGroup?: boolean;
}

function PropertyEditor({
  row,
  value,
  onChange,
  onFinish,
}: GridEditorProps<PropertyGridRow> & { row: PropertyGridRow }) {
  if (typeof row.editor === 'function') return row.editor({ value, row, onChange, onFinish });
  const type = row.editor?.type ?? 'text';
  if (type === 'number')
    return (
      <NumberBox
        size="small"
        value={typeof value === 'number' ? value : null}
        onChange={onChange}
        onBlur={onFinish}
      />
    );
  if (type === 'checkbox')
    return (
      <CheckBox
        checked={Boolean(value)}
        onChange={(next) => {
          onChange(next);
          onFinish();
        }}
      />
    );
  if (type === 'combo')
    return (
      <ComboBox
        size="small"
        options={row.editor?.options ?? []}
        value={value as string | number | null}
        onChange={(next) => {
          onChange(next);
          onFinish();
        }}
      />
    );
  if (type === 'date')
    return (
      <DateBox
        size="small"
        value={value instanceof Date ? value : null}
        onChange={(next) => {
          onChange(next);
          onFinish();
        }}
      />
    );
  return (
    <TextBox
      bindToForm={false}
      size="small"
      value={String(value ?? '')}
      onChange={onChange}
      onBlur={onFinish}
      autoFocus
    />
  );
}

export function PropertyGrid<T extends PropertyGridRow = PropertyGridRow>({
  rows: rowData,
  defaultRows,
  onRowsChange,
  rowKey = 'name',
  showGroup = true,
  ...props
}: PropertyGridProps<T>) {
  const [rows, setRows] = useControllableState({
    value: rowData,
    defaultValue: defaultRows ?? rowData ?? [],
    onChange: onRowsChange,
  });
  return (
    <DataGrid<T>
      {...props}
      rows={rows}
      rowKey={rowKey}
      editMode="cell"
      groupField={showGroup ? 'group' : undefined}
      onCellEdit={(change) => {
        const key = typeof rowKey === 'function' ? rowKey(change.row) : change.row[rowKey];
        setRows(
          rows.map((row) => {
            const currentKey = typeof rowKey === 'function' ? rowKey(row) : row[rowKey];
            return currentKey === key ? { ...row, value: change.value } : row;
          }),
        );
        props.onCellEdit?.(change);
      }}
    >
      <GridColumn<T> field="name" title="属性" width="38%" />
      <GridColumn<T>
        field="value"
        title="值"
        editable
        editor={({ value, row, onChange, onFinish }) => (
          <PropertyEditor value={value} row={row} onChange={onChange} onFinish={onFinish} />
        )}
      />
    </DataGrid>
  );
}
