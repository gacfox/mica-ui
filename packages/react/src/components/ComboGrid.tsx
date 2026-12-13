import { useContext, useRef, useState } from 'react';
import type { Key, ReactNode } from 'react';
import { AnchorPopup } from '../internal/AnchorPopup';
import { ChevronDownIcon, SearchIcon } from '../internal/icons';
import { getDataValue, useControllableState } from '../internal/utils';
import { DataGrid, type GridColumnProps } from './DataGrid';
import { FieldBindingContext } from './Form';
import { TextBox, type TextBoxProps } from './TextBox';

export type ComboGridValue = Key | Key[] | null;

export interface ComboGridProps<T> extends Omit<
  TextBoxProps,
  'value' | 'defaultValue' | 'onChange' | 'readOnly'
> {
  rows: T[];
  rowKey: keyof T | ((row: T) => Key);
  displayField: keyof T | string;
  columns?: Array<GridColumnProps<T>>;
  children?: ReactNode;
  value?: ComboGridValue;
  defaultValue?: ComboGridValue;
  onChange?: (value: ComboGridValue, rows?: T[] | T) => void;
  popupWidth?: number;
  multiple?: boolean;
  filterable?: boolean;
  closeOnSelect?: boolean;
  maxSelectedLabels?: number;
  selectedCountText?: (count: number) => string;
}

export function ComboGrid<T>({
  rows,
  rowKey,
  displayField,
  columns,
  children,
  value,
  defaultValue = null,
  onChange,
  popupWidth = 480,
  multiple = false,
  filterable = true,
  closeOnSelect,
  maxSelectedLabels,
  selectedCountText,
  clearable,
  ...props
}: ComboGridProps<T>) {
  const field = useContext(FieldBindingContext);
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const external =
    value !== undefined ? value : field ? (field.value as ComboGridValue) : undefined;
  const [current, setCurrent] = useControllableState<ComboGridValue>({
    value: external,
    defaultValue,
  });
  const getKey = (row: T) => (typeof rowKey === 'function' ? rowKey(row) : (row[rowKey] as Key));
  const values = Array.isArray(current) ? current : current == null ? [] : [current];
  const selectedRows = rows.filter((row) => values.includes(getKey(row)));
  const labels = selectedRows.map((row) => String(getDataValue(row, displayField) ?? ''));
  const displayValue =
    maxSelectedLabels !== undefined && labels.length > maxSelectedLabels
      ? (selectedCountText?.(labels.length) ?? `已选 ${labels.length} 项`)
      : labels.join(', ');
  const filteredRows =
    filterable && search
      ? rows.filter((row) =>
          String(getDataValue(row, displayField) ?? '')
            .toLocaleLowerCase()
            .includes(search.toLocaleLowerCase()),
        )
      : rows;

  function commit(next: ComboGridValue, selected?: T[] | T) {
    setCurrent(next);
    onChange?.(next, selected);
    field?.setValue(next);
  }

  return (
    <span ref={rootRef} className="mica-combo-grid">
      <TextBox
        {...props}
        bindToForm={false}
        id={props.id ?? field?.id}
        value={displayValue}
        readOnly
        clearable={clearable ?? values.length > 0}
        onClear={() => commit(multiple ? [] : null, multiple ? [] : undefined)}
        onClick={() => setOpen(true)}
        addonAfter={
          <button
            type="button"
            className="mica-input__action"
            tabIndex={-1}
            aria-label="Open grid"
            onClick={() => setOpen(!open)}
          >
            <ChevronDownIcon />
          </button>
        }
      />
      <AnchorPopup
        anchorRef={rootRef}
        open={open}
        onClose={() => {
          setOpen(false);
          setSearch('');
        }}
      >
        <div
          className="mica-combo-grid__popup"
          style={{ width: popupWidth, maxWidth: 'calc(100vw - 12px)' }}
        >
          {filterable && (
            <div className="mica-combo-grid__search">
              <SearchIcon size={13} />
              <TextBox
                bindToForm={false}
                size="small"
                value={search}
                placeholder={props.placeholder ?? '搜索'}
                onChange={setSearch}
                autoFocus
              />
            </div>
          )}
          <DataGrid
            rows={filteredRows}
            rowKey={rowKey}
            columns={columns}
            selectionMode={multiple ? 'multiple' : 'single'}
            selectedKeys={values}
            emptyText={search ? '没有匹配项' : undefined}
            onSelectionChange={(keys, selected) => {
              if (multiple) {
                commit(keys, selected);
                if (closeOnSelect) setOpen(false);
              } else {
                const row = selected[0];
                if (!row) return;
                const key = getKey(row);
                commit(key, row);
                setOpen(false);
              }
            }}
          >
            {children}
          </DataGrid>
        </div>
      </AnchorPopup>
    </span>
  );
}
