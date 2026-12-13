import { forwardRef, useContext, useRef, useState } from 'react';
import type { ForwardedRef, Key, ReactElement, ReactNode } from 'react';
import { AnchorPopup } from '../internal/AnchorPopup';
import { ChevronDownIcon, SearchIcon } from '../internal/icons';
import { getDataValue, useControllableState } from '../internal/utils';
import { FieldBindingContext } from './Form';
import { TextBox, type TextBoxProps } from './TextBox';
import { TreeGrid } from './TreeGrid';
import type { GridColumnProps } from './DataGrid';

export type ComboTreeGridValue = Key | Key[] | null;

export interface ComboTreeGridProps<T> extends Omit<
  TextBoxProps,
  'value' | 'defaultValue' | 'onChange' | 'readOnly'
> {
  rows: T[];
  rowKey: keyof T | ((row: T) => Key);
  treeField: keyof T | string;
  childrenField?: keyof T | string;
  displayField: keyof T | string;
  columns?: Array<GridColumnProps<T>>;
  children?: ReactNode;
  value?: ComboTreeGridValue;
  defaultValue?: ComboTreeGridValue;
  onChange?: (value: ComboTreeGridValue, rows?: T[] | T) => void;
  popupWidth?: number;
  multiple?: boolean;
  filterable?: boolean;
  closeOnSelect?: boolean;
  defaultExpandedKeys?: Key[];
  loadChildren?: (row: T) => Promise<T[]>;
  hasChildrenField?: keyof T | string;
  cascadeCheck?: boolean;
  maxSelectedLabels?: number;
  selectedCountText?: (count: number) => string;
  searchPlaceholder?: string;
}

function flattenRows<T>(rows: T[], childrenField: keyof T | string): T[] {
  return rows.flatMap((row) => {
    const children = getDataValue(row, childrenField) as T[] | undefined;
    return [row, ...(children ? flattenRows(children, childrenField) : [])];
  });
}

export const ComboTreeGrid = forwardRef<HTMLInputElement, ComboTreeGridProps<unknown>>(
  function ComboTreeGrid<T>(
    {
      rows,
      rowKey,
      treeField,
      childrenField = 'children',
      displayField,
      columns,
      children,
      value,
      defaultValue = null,
      onChange,
      popupWidth = 560,
      multiple = false,
      filterable = true,
      closeOnSelect,
      defaultExpandedKeys,
      loadChildren,
      hasChildrenField,
      cascadeCheck = false,
      maxSelectedLabels,
      selectedCountText,
      searchPlaceholder,
      clearable,
      ...props
    }: ComboTreeGridProps<T>,
    ref: ForwardedRef<HTMLInputElement>,
  ) {
    const field = useContext(FieldBindingContext);
    const rootRef = useRef<HTMLSpanElement | null>(null);
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const external =
      value !== undefined ? value : field ? (field.value as ComboTreeGridValue) : undefined;
    const [current, setCurrent] = useControllableState<ComboTreeGridValue>({
      value: external,
      defaultValue,
    });
    const values = Array.isArray(current) ? current : current == null ? [] : [current];
    const getKey = (row: T) => (typeof rowKey === 'function' ? rowKey(row) : (row[rowKey] as Key));
    const allRows = flattenRows(rows, childrenField);
    const labels = values.map((key) => {
      const row = allRows.find((item) => getKey(item) === key);
      return row ? String(getDataValue(row, displayField) ?? key) : String(key);
    });
    const displayValue =
      maxSelectedLabels !== undefined && labels.length > maxSelectedLabels
        ? (selectedCountText?.(labels.length) ?? `已选 ${labels.length} 项`)
        : labels.join(', ');
    const gridColumns =
      columns ?? (children ? undefined : [{ field: displayField, title: String(displayField) }]);

    function commit(next: ComboTreeGridValue, selected?: T[] | T) {
      setCurrent(next);
      onChange?.(next, selected);
      field?.setValue(next);
    }

    return (
      <span ref={rootRef} className="mica-combo-tree-grid">
        <TextBox
          {...props}
          ref={ref}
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
              aria-label="Open tree grid"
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
            className="mica-combo-tree-grid__popup"
            style={{ width: popupWidth, maxWidth: 'calc(100vw - 12px)' }}
          >
            {filterable && (
              <div className="mica-combo-grid__search">
                <SearchIcon size={13} />
                <TextBox
                  bindToForm={false}
                  size="small"
                  value={search}
                  placeholder={searchPlaceholder ?? props.placeholder ?? '搜索'}
                  onChange={setSearch}
                  autoFocus
                />
              </div>
            )}
            <TreeGrid<T>
              rows={rows}
              rowKey={rowKey}
              treeField={treeField}
              childrenField={childrenField}
              columns={gridColumns}
              defaultExpandedKeys={defaultExpandedKeys}
              loadChildren={loadChildren}
              hasChildrenField={hasChildrenField}
              checkbox={multiple}
              cascadeCheck={cascadeCheck}
              checkedKeys={values}
              onCheckedKeysChange={(keys) => {
                const selected = keys
                  .map((key) => allRows.find((row) => getKey(row) === key))
                  .filter((row): row is T => Boolean(row));
                commit(multiple ? keys : (keys[0] ?? null), multiple ? selected : selected[0]);
                if (!multiple && (closeOnSelect ?? true)) setOpen(false);
              }}
              selectionMode={multiple ? 'multiple' : 'single'}
              selectedKeys={values}
              checkOnSelect={false}
              selectOnCheck={false}
              onSelectionChange={(keys, selected) => {
                if (multiple) return;
                const row = selected[0];
                if (!row) return;
                commit(getKey(row), row);
                if (closeOnSelect ?? true) setOpen(false);
              }}
              filters={filterable && search ? { [String(displayField)]: search } : {}}
            >
              {gridColumns ? null : children}
            </TreeGrid>
          </div>
        </AnchorPopup>
      </span>
    );
  },
) as <T>(props: ComboTreeGridProps<T> & { ref?: ForwardedRef<HTMLInputElement> }) => ReactElement;
