import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type {
  CSSProperties,
  ForwardedRef,
  HTMLAttributes,
  Key,
  ReactElement,
  ReactNode,
} from 'react';
import { ChevronDownIcon, ChevronRightIcon, LoadingIcon } from '../internal/icons';
import { cx, getDataValue, useControllableState } from '../internal/utils';
import { DataSource } from '../core/dataSource';
import { EditableRowsStore } from '../core/editableRows';
import { useMica } from '../theme/MicaProvider';
import { TextBox } from './TextBox';
import { Pagination } from './Pagination';
import { GridColumnGroup } from './GridColumnGroup';
import { AnchorPopup } from '../internal/AnchorPopup';
import { Button } from './Button';
import { CheckBox } from './CheckBox';

export interface GridEditorProps<T> {
  value: unknown;
  row: T;
  onChange: (value: unknown) => void;
  onFinish: () => void;
}

export interface GridColumnProps<T = unknown> {
  columnKey?: string;
  field?: keyof T | string;
  title: ReactNode;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  resizable?: boolean;
  hidden?: boolean;
  sorter?: (left: T, right: T) => number;
  fixed?: 'left' | 'right';
  group?: string;
  filterable?: boolean;
  filter?: (value: unknown, row: T, filterValue: unknown) => boolean;
  editable?: boolean;
  editor?: (props: GridEditorProps<T>) => ReactNode;
  render?: (value: unknown, row: T, rowIndex: number) => ReactNode;
}

export function GridColumn<T>(_props: GridColumnProps<T>) {
  return null;
}

export type GridSortOrder = 'ascend' | 'descend';
export interface GridSort {
  field: string;
  order: GridSortOrder;
}

export interface GridPagination {
  page: number;
  pageSize: number;
  total?: number;
  pageSizeOptions?: number[];
  onChange: (page: number, pageSize: number) => void;
}

export interface DataGridHandle {
  beginEdit: (rowKey: Key) => void;
  endEdit: () => void;
  cancelEdit: () => void;
  scrollToRow: (rowKey: Key) => void;
}

export interface DataGridProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  rows?: T[];
  dataSource?: DataSource<T>;
  rowKey: keyof T | ((row: T) => Key);
  columns?: Array<GridColumnProps<T>>;
  children?: ReactNode;
  loading?: boolean;
  emptyText?: ReactNode;
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Key[];
  defaultSelectedKeys?: Key[];
  onSelectionChange?: (keys: Key[], rows: T[]) => void;
  checkedKeys?: Key[];
  defaultCheckedKeys?: Key[];
  indeterminateKeys?: Key[];
  onCheckedKeysChange?: (keys: Key[], rows: T[]) => void;
  checkOnSelect?: boolean;
  selectOnCheck?: boolean;
  onBeforeSelect?: (row: T, key: Key) => boolean;
  onBeforeCheck?: (row: T, key: Key, checked: boolean) => boolean;
  onCheck?: (row: T, checked: boolean) => void;
  sort?: GridSort | GridSort[] | null;
  defaultSort?: GridSort | GridSort[] | null;
  onSortChange?: (sort: GridSort | GridSort[] | null) => void;
  multiSort?: boolean;
  columnWidths?: Record<string, number>;
  defaultColumnWidths?: Record<string, number>;
  onColumnWidthChange?: (field: string, width: number) => void;
  columnVisibility?: Record<string, boolean>;
  defaultColumnVisibility?: Record<string, boolean>;
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  columnSettings?: boolean;
  filterable?: boolean;
  filters?: Record<string, unknown>;
  defaultFilters?: Record<string, unknown>;
  onFiltersChange?: (filters: Record<string, unknown>) => void;
  editMode?: 'none' | 'cell' | 'row';
  editTrigger?: 'click' | 'doubleClick';
  onCellEdit?: (change: { row: T; rowIndex: number; field: string; value: unknown }) => void;
  onRowEditStart?: (row: T, rowIndex: number) => void;
  onRowEdit?: (row: T, rowIndex: number) => void;
  onRowEditCancel?: (row: T, rowIndex: number) => void;
  onRowEditValidate?: (row: T) => boolean | string | undefined;
  editableRows?: EditableRowsStore<T>;
  virtualScroll?: boolean;
  fitColumns?: boolean;
  localSort?: boolean;
  localFilter?: boolean;
  rowHeight?: number;
  pagination?: GridPagination;
  groupField?: keyof T | string;
  renderGroup?: (value: unknown, rows: T[]) => ReactNode;
  collapsedGroups?: string[];
  defaultCollapsedGroups?: string[];
  onCollapsedGroupsChange?: (groups: string[]) => void;
  renderDetail?: (row: T, rowIndex: number) => ReactNode;
  expandedRowKeys?: Key[];
  defaultExpandedRowKeys?: Key[];
  onExpandedRowsChange?: (keys: Key[]) => void;
  rowNumbers?: boolean;
  rowNumberWidth?: number;
  toolbar?: ReactNode;
  footerRows?: Array<Record<string, unknown>>;
  rowStyler?: (row: T, rowIndex: number) => CSSProperties | string | undefined;
  cellStyler?: (
    value: unknown,
    row: T,
    field: string,
    rowIndex: number,
  ) => CSSProperties | string | undefined;
  headerStyler?: (
    column: GridColumnProps<T>,
    columnIndex: number,
  ) => CSSProperties | string | undefined;
  onRowDoubleClick?: (row: T, rowIndex: number) => void;
  onRowContextMenu?: (
    event: React.MouseEvent<HTMLTableRowElement>,
    row: T,
    rowIndex: number,
  ) => void;
  onCellClick?: (value: unknown, row: T, field: string, rowIndex: number) => void;
  onHeaderContextMenu?: (
    event: React.MouseEvent<HTMLTableHeaderCellElement>,
    field: string,
  ) => void;
  onRowClick?: (row: T, rowIndex: number) => void;
  rowProps?: (row: T, rowIndex: number) => HTMLAttributes<HTMLTableRowElement>;
}

interface EditingCell {
  rowKey: Key;
  columnKey: string;
  value: unknown;
}

function customStyle(value: CSSProperties | string | undefined): {
  className?: string;
  style?: CSSProperties;
} {
  return typeof value === 'string' ? { className: value } : { style: value };
}

function DataGridInner<T>(
  {
    rows: rowData,
    dataSource,
    rowKey,
    columns: columnConfig,
    children,
    loading: loadingProp = false,
    emptyText,
    selectionMode = 'none',
    selectedKeys,
    defaultSelectedKeys = [],
    onSelectionChange,
    checkedKeys,
    defaultCheckedKeys,
    indeterminateKeys = [],
    onCheckedKeysChange,
    checkOnSelect = true,
    selectOnCheck = true,
    onBeforeSelect,
    onBeforeCheck,
    onCheck,
    sort,
    defaultSort = null,
    onSortChange,
    multiSort = false,
    columnWidths,
    defaultColumnWidths = {},
    onColumnWidthChange,
    columnVisibility,
    defaultColumnVisibility = {},
    onColumnVisibilityChange,
    columnSettings = false,
    filterable = false,
    filters,
    defaultFilters = {},
    onFiltersChange,
    editMode = 'none',
    editTrigger = 'doubleClick',
    onCellEdit,
    onRowEditStart,
    onRowEdit,
    onRowEditCancel,
    onRowEditValidate,
    editableRows,
    virtualScroll = false,
    fitColumns = false,
    localSort = true,
    localFilter = true,
    rowHeight = 31,
    pagination,
    groupField,
    renderGroup,
    collapsedGroups,
    defaultCollapsedGroups = [],
    onCollapsedGroupsChange,
    renderDetail,
    expandedRowKeys,
    defaultExpandedRowKeys = [],
    onExpandedRowsChange,
    rowNumbers = false,
    rowNumberWidth = 34,
    toolbar,
    footerRows,
    rowStyler,
    cellStyler,
    headerStyler,
    onRowDoubleClick,
    onRowContextMenu,
    onCellClick,
    onHeaderContextMenu,
    onRowClick,
    rowProps,
    className,
    onScroll,
    ...props
  }: DataGridProps<T>,
  ref: ForwardedRef<DataGridHandle>,
) {
  const { locale } = useMica();
  const fallbackSource = useRef<DataSource<T> | null>(null);
  if (!fallbackSource.current)
    fallbackSource.current = new DataSource<T>({ load: async () => ({ rows: [], total: 0 }) });
  const editableFallback = useRef<EditableRowsStore<T> | null>(null);
  if (!editableFallback.current)
    editableFallback.current = new EditableRowsStore<T>(rowKey, rowData ?? []);
  const rowStore = editableRows ?? editableFallback.current;
  const editableSnapshot = useSyncExternalStore(
    rowStore.subscribe,
    rowStore.getSnapshot,
    rowStore.getSnapshot,
  );
  const source = dataSource ?? fallbackSource.current;
  const sourceSnapshot = useSyncExternalStore(
    source.subscribe,
    source.getSnapshot,
    source.getSnapshot,
  );
  const rows = editableRows
    ? editableSnapshot.rows
    : rowData !== undefined
      ? rowData
      : dataSource
        ? sourceSnapshot.rows
        : [];
  const loading = loadingProp || (dataSource ? sourceSnapshot.loading : false);
  const [editing, setEditing] = useState<EditingCell | null>(null);
  const [editingRow, setEditingRow] = useState<{ key: Key; draft: T } | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [measuredHeight, setMeasuredHeight] = useState(0);
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const columnResize = useRef<{ startX: number; width: number; field: string } | null>(null);
  useEffect(() => {
    if (dataSource) void dataSource.load().catch(() => undefined);
  }, [dataSource]);
  useEffect(() => {
    if (!editableRows || !dataSource || sourceSnapshot.loading || sourceSnapshot.error != null)
      return;
    editableRows.setRows(sourceSnapshot.rows);
  }, [editableRows, dataSource, sourceSnapshot.loading, sourceSnapshot.error, sourceSnapshot.rows]);
  useEffect(() => {
    if (!scrollRef.current) return;
    const element = scrollRef.current;
    const measure = () => {
      setMeasuredHeight(element.clientHeight);
      setMeasuredWidth(element.clientWidth);
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [virtualScroll, props.style?.height]);

  const declaredColumns: GridColumnProps<T>[] = [];
  const declaredGroups: Array<{ title: ReactNode; start: number; count: number }> = [];
  if (!columnConfig) {
    Children.toArray(children).forEach((child) => {
      if (!isValidElement(child)) return;
      if (child.type === GridColumnGroup) {
        const group = child.props as { title: ReactNode; children?: ReactNode };
        const groupColumns = Children.toArray(group.children)
          .filter((item): item is ReactElement<GridColumnProps<T>> =>
            isValidElement<GridColumnProps<T>>(item),
          )
          .map((item) => item.props);
        if (groupColumns.length)
          declaredGroups.push({
            title: group.title,
            start: declaredColumns.length,
            count: groupColumns.length,
          });
        declaredColumns.push(...groupColumns);
      } else if (isValidElement<GridColumnProps<T>>(child)) {
        declaredColumns.push(child.props);
      }
    });
  }
  const getColumnKey = (column: GridColumnProps<T>, index: number) =>
    column.columnKey ?? (column.field !== undefined ? String(column.field) : `column-${index}`);
  const [visibility, setVisibility] = useControllableState({
    value: columnVisibility,
    defaultValue: defaultColumnVisibility,
    onChange: onColumnVisibilityChange,
  });
  const availableColumns = (columnConfig ?? declaredColumns).filter((column) => !column.hidden);
  const columns = availableColumns.filter(
    (column, index) => visibility[getColumnKey(column, index)] !== false,
  );
  const [columnMenuOpen, setColumnMenuOpen] = useState(false);
  const columnMenuRef = useRef<HTMLSpanElement | null>(null);
  const [runtimeWidths, setRuntimeWidths] = useControllableState({
    value: columnWidths,
    defaultValue: defaultColumnWidths,
  });
  const groups = columnConfig
    ? columns.reduce<Array<{ title: ReactNode; start: number; count: number }>>(
        (result, column, index) => {
          if (!column.group) return result;
          const previous = result[result.length - 1];
          if (previous?.title === column.group && previous.start + previous.count === index)
            previous.count += 1;
          else result.push({ title: column.group, start: index, count: 1 });
          return result;
        },
        [],
      )
    : (() => {
        const result: Array<{ title: ReactNode; start: number; count: number }> = [];
        let cursor = 0;
        availableColumns.forEach((column, index) => {
          if (visibility[getColumnKey(column, index)] === false) return;
          const declared = declaredGroups.find(
            (group) => index >= group.start && index < group.start + group.count,
          );
          if (declared) {
            const previous = result[result.length - 1];
            if (
              previous &&
              previous.title === declared.title &&
              previous.start + previous.count === cursor
            ) {
              previous.count += 1;
            } else {
              result.push({ title: declared.title, start: cursor, count: 1 });
            }
          }
          cursor += 1;
        });
        return result;
      })();
  const getRowKey = (row: T): Key =>
    typeof rowKey === 'function' ? rowKey(row) : (row[rowKey] as Key);
  const [selection, setSelection] = useControllableState<Key[]>({
    value: selectedKeys,
    defaultValue: defaultSelectedKeys,
  });
  const [checked, setChecked] = useControllableState<Key[]>({
    value: checkedKeys,
    defaultValue: defaultCheckedKeys ?? defaultSelectedKeys,
    onChange: (next) =>
      onCheckedKeysChange?.(
        next,
        rows.filter((row) => next.includes(getRowKey(row))),
      ),
  });
  const [currentSort, setCurrentSort] = useControllableState<GridSort | GridSort[] | null>({
    value: sort,
    defaultValue: defaultSort,
    onChange: onSortChange,
  });
  const sortList = currentSort ? (Array.isArray(currentSort) ? currentSort : [currentSort]) : [];
  const [currentFilters, setFilters] = useControllableState({
    value: filters,
    defaultValue: defaultFilters,
    onChange: onFiltersChange,
  });

  const filteredRows = useMemo(() => {
    if (dataSource || !localFilter) return rows;
    return rows.filter((row) =>
      columns.every((column, index) => {
        const filterValue = currentFilters[getColumnKey(column, index)];
        if (filterValue == null || filterValue === '') return true;
        const value = column.field ? getDataValue(row, column.field) : undefined;
        return column.filter
          ? column.filter(value, row, filterValue)
          : String(value ?? '')
              .toLocaleLowerCase()
              .includes(String(filterValue).toLocaleLowerCase());
      }),
    );
  }, [rows, columns, currentFilters, dataSource, localFilter]);
  const sortedRows = useMemo(() => {
    if (!sortList.length || dataSource || !localSort) return filteredRows;
    return filteredRows
      .map((row, index) => ({ row, index }))
      .sort((a, b) => {
        for (const sortItem of sortList) {
          const sortColumn = columns.find(
            (column, index) => getColumnKey(column, index) === sortItem.field,
          );
          const result = sortColumn?.sorter
            ? sortColumn.sorter(a.row, b.row)
            : (() => {
                const left = getDataValue(a.row, sortItem.field);
                const right = getDataValue(b.row, sortItem.field);
                return typeof left === 'number' && typeof right === 'number'
                  ? left - right
                  : String(left ?? '').localeCompare(String(right ?? ''), locale.locale, {
                      numeric: true,
                    });
              })();
          if (result !== 0) return sortItem.order === 'ascend' ? result : -result;
        }
        return a.index - b.index;
      })
      .map(({ row }) => row);
  }, [filteredRows, sortList, columns, dataSource, localSort, locale.locale]);
  const pageRows =
    pagination && !dataSource
      ? sortedRows.slice(
          (pagination.page - 1) * pagination.pageSize,
          pagination.page * pagination.pageSize,
        )
      : sortedRows;
  const viewportHeight =
    measuredHeight || (typeof props.style?.height === 'number' ? props.style.height : 400);
  const virtualRange = virtualScroll
    ? {
        start: Math.max(0, Math.floor(scrollTop / rowHeight) - 4),
        end: Math.min(pageRows.length, Math.ceil((scrollTop + viewportHeight) / rowHeight) + 4),
      }
    : { start: 0, end: pageRows.length };
  const visibleRows = virtualScroll
    ? pageRows.slice(virtualRange.start, virtualRange.end)
    : pageRows;
  const [collapsedGroupKeys, setCollapsedGroupKeys] = useControllableState({
    value: collapsedGroups,
    defaultValue: defaultCollapsedGroups,
    onChange: onCollapsedGroupsChange,
  });
  const [expandedDetailKeys, setExpandedDetailKeys] = useControllableState({
    value: expandedRowKeys,
    defaultValue: defaultExpandedRowKeys,
    onChange: onExpandedRowsChange,
  });
  const groupRows = new Map<string, T[]>();
  const firstGroupByRow = new Map<Key, string>();
  const groupByRow = new Map<Key, string>();
  const firstSeenGroups = new Set<string>();
  if (groupField) {
    pageRows.forEach((row) => {
      const value = String(getDataValue(row, groupField) ?? '');
      if (!groupRows.has(value)) groupRows.set(value, []);
      groupRows.get(value)!.push(row);
      groupByRow.set(getRowKey(row), value);
      if (!firstSeenGroups.has(value)) {
        firstSeenGroups.add(value);
        firstGroupByRow.set(getRowKey(row), value);
      }
    });
  }

  function selectRow(row: T) {
    if (selectionMode === 'none') return;
    const key = getRowKey(row);
    if (onBeforeSelect && !onBeforeSelect(row, key)) return;
    const next =
      selectionMode === 'single'
        ? [key]
        : selection.includes(key)
          ? selection.filter((item) => item !== key)
          : [...selection, key];
    setSelection(next);
    onSelectionChange?.(
      next,
      rows.filter((item) => next.includes(getRowKey(item))),
    );
    if (checkOnSelect) setChecked(next);
  }

  function checkRow(row: T) {
    if (selectionMode === 'none') return;
    const key = getRowKey(row);
    const nextChecked = !checked.includes(key);
    if (onBeforeCheck && !onBeforeCheck(row, key, nextChecked)) return;
    const next = nextChecked ? [...checked, key] : checked.filter((item) => item !== key);
    setChecked(next);
    onCheck?.(row, nextChecked);
    if (selectOnCheck) {
      const nextSelection = selectionMode === 'single' ? [key] : next;
      setSelection(nextSelection);
      onSelectionChange?.(
        nextSelection,
        rows.filter((item) => nextSelection.includes(getRowKey(item))),
      );
    }
  }

  function updateFilter(key: string, value: string) {
    const next = { ...currentFilters, [key]: value };
    setFilters(next);
    if (dataSource) void dataSource.setQuery({ filters: next }).catch(() => undefined);
  }

  function updateSort(column: GridColumnProps<T>, index: number) {
    const field = getColumnKey(column, index);
    const activeSort = sortList.find((item) => item.field === field)?.order;
    const nextSort = {
      field,
      order: activeSort === 'ascend' ? ('descend' as const) : ('ascend' as const),
    };
    const nextSorts = multiSort
      ? [...sortList.filter((item) => item.field !== field), nextSort]
      : [nextSort];
    setCurrentSort(multiSort ? nextSorts : nextSort);
    if (dataSource) void dataSource.setQuery({ sorts: nextSorts }).catch(() => undefined);
  }

  function finishEdit() {
    if (!editing) return;
    const rowIndex = rows.findIndex((row) => getRowKey(row) === editing.rowKey);
    const row = rows[rowIndex];
    if (row) onCellEdit?.({ row, rowIndex, field: editing.columnKey, value: editing.value });
    setEditing(null);
  }

  function widthFor(column: GridColumnProps<T>, index: number): number | string | undefined {
    const runtimeWidth = runtimeWidths[getColumnKey(column, index)] ?? column.width;
    if (runtimeWidth !== undefined || !fitColumns || column.fixed)
      return runtimeWidth ?? (column.fixed ? 150 : undefined);
    const reserved =
      (rowNumbers ? rowNumberWidth : 0) +
      (showDetailColumn ? 34 : 0) +
      (selectionMode === 'multiple' ? 34 : 0) +
      (showRowActions ? 116 : 0);
    const fixedWidth = columns
      .filter((item) => item.fixed)
      .reduce((sum, item) => sum + (Number(widthFor(item, columns.indexOf(item))) || 150), 0);
    const flexibleCount = columns.filter((item) => !item.fixed).length;
    return flexibleCount
      ? Math.max(40, (measuredWidth - reserved - fixedWidth) / flexibleCount)
      : undefined;
  }

  function beginColumnResize(
    event: React.PointerEvent<HTMLSpanElement>,
    column: GridColumnProps<T>,
    index: number,
  ) {
    event.preventDefault();
    event.stopPropagation();
    const field = getColumnKey(column, index);
    columnResize.current = {
      startX: event.clientX,
      width: Number(widthFor(column, index)) || 150,
      field,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveColumnResize(event: React.PointerEvent<HTMLSpanElement>) {
    const start = columnResize.current;
    if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const width = Math.max(40, start.width + event.clientX - start.startX);
    setRuntimeWidths({ ...runtimeWidths, [start.field]: width });
    onColumnWidthChange?.(start.field, width);
  }

  function endColumnResize(event: React.PointerEvent<HTMLSpanElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    columnResize.current = null;
  }

  function fixedStyle(column: GridColumnProps<T>, index: number): CSSProperties {
    if (!column.fixed) return {};
    const width = (item: GridColumnProps<T>) =>
      Number(runtimeWidths[getColumnKey(item, columns.indexOf(item))] ?? item.width ?? 150);
    const offset =
      column.fixed === 'left'
        ? columns
            .slice(0, index)
            .filter((item) => item.fixed === 'left')
            .reduce((sum, item) => sum + width(item), selectionMode === 'multiple' ? 34 : 0)
        : columns
            .slice(index + 1)
            .filter((item) => item.fixed === 'right')
            .reduce((sum, item) => sum + width(item), 0);
    return { position: 'sticky', [column.fixed]: offset, zIndex: 2 } as CSSProperties;
  }

  function renderHeaderCell(column: GridColumnProps<T>, index: number, rowSpan?: number) {
    const field = getColumnKey(column, index);
    const activeSort = sortList.find((item) => item.field === field)?.order;
    return (
      <th
        key={field}
        rowSpan={rowSpan}
        aria-sort={
          activeSort === 'ascend' ? 'ascending' : activeSort === 'descend' ? 'descending' : 'none'
        }
        className={cx(column.fixed && 'mica-grid__fixed')}
        style={{
          ...fixedStyle(column, index),
          ...customStyle(headerStyler?.(column, index)).style,
        }}
        onContextMenu={(event) => onHeaderContextMenu?.(event, field)}
      >
        {column.sortable ? (
          <button
            type="button"
            className="mica-grid__sort"
            onClick={() => updateSort(column, index)}
          >
            <span>{column.title}</span>
            <ChevronDownIcon
              className={activeSort === 'ascend' ? 'mica-grid__sort-asc' : undefined}
            />
          </button>
        ) : (
          column.title
        )}
        {column.resizable && (
          <span
            className="mica-grid__resize-handle"
            role="separator"
            aria-label={`Resize ${getColumnKey(column, index)}`}
            onPointerDown={(event) => beginColumnResize(event, column, index)}
            onPointerMove={moveColumnResize}
            onPointerUp={endColumnResize}
            onPointerCancel={endColumnResize}
            onClick={(event) => event.stopPropagation()}
          />
        )}
      </th>
    );
  }

  const allVisibleSelected =
    pageRows.length > 0 && pageRows.every((row) => checked.includes(getRowKey(row)));
  const showRowActions = editMode === 'row';
  const showDetailColumn = Boolean(renderDetail);
  const columnCount =
    columns.length +
    (selectionMode === 'multiple' ? 1 : 0) +
    (rowNumbers ? 1 : 0) +
    (showRowActions ? 1 : 0) +
    (showDetailColumn ? 1 : 0);

  function beginRowEdit(row: T, rowIndex: number) {
    if (editMode !== 'row') return;
    setEditingRow({ key: getRowKey(row), draft: { ...row } });
    setEditError(null);
    onRowEditStart?.(row, rowIndex);
  }

  function saveRowEdit() {
    if (!editingRow) return;
    const validation = onRowEditValidate?.(editingRow.draft);
    if (validation === false || typeof validation === 'string') {
      setEditError(typeof validation === 'string' ? validation : '行校验失败');
      return;
    }
    const rowIndex = rows.findIndex((row) => getRowKey(row) === editingRow.key);
    if (editableRows) editableRows.updateRow(editingRow.key, editingRow.draft);
    onRowEdit?.(editingRow.draft, rowIndex);
    setEditingRow(null);
    setEditError(null);
  }

  function cancelRowEdit() {
    if (!editingRow) return;
    const rowIndex = rows.findIndex((row) => getRowKey(row) === editingRow.key);
    onRowEditCancel?.(rows[rowIndex] ?? editingRow.draft, rowIndex);
    setEditingRow(null);
    setEditError(null);
  }

  useImperativeHandle(
    ref,
    () => ({
      beginEdit: (key) => {
        const rowIndex = rows.findIndex((row) => getRowKey(row) === key);
        if (rowIndex < 0) return;
        if (editMode === 'row') beginRowEdit(rows[rowIndex]!, rowIndex);
        else if (editMode === 'cell') {
          const column = columns.find((item) => item.editable || item.editor);
          if (column)
            setEditing({
              rowKey: key,
              columnKey: getColumnKey(column, columns.indexOf(column)),
              value: getDataValue(rows[rowIndex]!, column.field ?? ''),
            });
        }
      },
      endEdit: () => {
        if (editingRow) saveRowEdit();
        else finishEdit();
      },
      cancelEdit: () => {
        if (editingRow) cancelRowEdit();
        else setEditing(null);
      },
      scrollToRow: (key) => {
        const rowIndex = sortedRows.findIndex((row) => getRowKey(row) === key);
        if (rowIndex >= 0)
          scrollRef.current?.scrollTo({ top: rowIndex * rowHeight, behavior: 'smooth' });
      },
    }),
    [rows, editingRow, editing, editMode, columns, sortedRows, rowHeight],
  );

  return (
    <div {...props} className={cx('mica-grid', virtualScroll && 'mica-grid--virtual', className)}>
      {(toolbar || columnSettings) && (
        <div className="mica-grid__toolbar">
          {toolbar}
          {columnSettings && (
            <span ref={columnMenuRef} className="mica-grid__column-settings">
              <Button
                size="small"
                aria-haspopup="dialog"
                aria-expanded={columnMenuOpen}
                onClick={() => setColumnMenuOpen(!columnMenuOpen)}
              >
                {locale.locale.startsWith('zh') ? '列设置' : 'Columns'}
              </Button>
              <AnchorPopup
                anchorRef={columnMenuRef}
                open={columnMenuOpen}
                onClose={() => setColumnMenuOpen(false)}
                placement="bottom-end"
                className="mica-grid__column-menu"
              >
                {availableColumns.map((column, index) => {
                  const key = getColumnKey(column, index);
                  return (
                    <CheckBox
                      key={key}
                      bindToForm={false}
                      checked={visibility[key] !== false}
                      onChange={(checked) => setVisibility({ ...visibility, [key]: checked })}
                    >
                      {column.title}
                    </CheckBox>
                  );
                })}
              </AnchorPopup>
            </span>
          )}
        </div>
      )}
      <div
        ref={scrollRef}
        className="mica-grid__scroll"
        onScroll={(event) => {
          if (virtualScroll) setScrollTop(event.currentTarget.scrollTop);
          onScroll?.(event);
        }}
      >
        <table>
          <colgroup>
            {showDetailColumn && <col style={{ width: 34 }} />}
            {rowNumbers && <col style={{ width: rowNumberWidth }} />}
            {selectionMode === 'multiple' && <col style={{ width: 34 }} />}
            {columns.map((column, index) => (
              <col key={getColumnKey(column, index)} style={{ width: widthFor(column, index) }} />
            ))}
            {showRowActions && <col style={{ width: 116 }} />}
          </colgroup>
          <thead>
            <tr>
              {showDetailColumn && <th aria-label="Detail" />}
              {rowNumbers && <th className="mica-grid__row-number" aria-label="Row number" />}
              {selectionMode === 'multiple' && (
                <th
                  className="mica-grid__selection mica-grid__fixed"
                  rowSpan={groups.length ? 2 : 1}
                  style={{ position: 'sticky', left: 0, zIndex: 3 }}
                >
                  <input
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={allVisibleSelected}
                    onChange={() => {
                      const visibleKeys = pageRows.map(getRowKey);
                      const next = allVisibleSelected
                        ? checked.filter((key) => !visibleKeys.includes(key))
                        : [...new Set([...checked, ...visibleKeys])];
                      setChecked(next);
                      if (selectOnCheck) {
                        setSelection(next);
                        onSelectionChange?.(
                          next,
                          rows.filter((row) => next.includes(getRowKey(row))),
                        );
                      }
                    }}
                  />
                </th>
              )}
              {groups.length === 0 &&
                columns.map((column, index) => renderHeaderCell(column, index))}
              {groups.length > 0 &&
                columns.map((column, index) => {
                  const group = groups.find((item) => item.start === index);
                  if (group)
                    return (
                      <th key={`group-${index}`} colSpan={group.count} className="mica-grid__group">
                        {group.title}
                      </th>
                    );
                  if (groups.some((item) => index > item.start && index < item.start + item.count))
                    return null;
                  return renderHeaderCell(column, index, 2);
                })}
              {showRowActions && <th rowSpan={groups.length ? 2 : 1}>操作</th>}
            </tr>
            {groups.length > 0 && (
              <tr>
                {showDetailColumn && <th />}
                {rowNumbers && <th className="mica-grid__row-number" />}
                {columns.map((column, index) =>
                  groups.some((item) => index >= item.start && index < item.start + item.count)
                    ? renderHeaderCell(column, index)
                    : null,
                )}
              </tr>
            )}
            {(filterable || columns.some((column) => column.filterable)) && (
              <tr className="mica-grid__filters">
                {showDetailColumn && <th />}
                {rowNumbers && <th className="mica-grid__row-number" />}
                {selectionMode === 'multiple' && (
                  <th className="mica-grid__fixed" style={{ position: 'sticky', left: 0 }} />
                )}
                {columns.map((column, index) => {
                  const key = getColumnKey(column, index);
                  return (
                    <th
                      key={key}
                      className={cx(column.fixed && 'mica-grid__fixed')}
                      style={fixedStyle(column, index)}
                    >
                      {(filterable || column.filterable) && column.field && (
                        <TextBox
                          bindToForm={false}
                          aria-label={`Filter ${key}`}
                          value={String(currentFilters[key] ?? '')}
                          onChange={(value) => updateFilter(key, value)}
                          size="small"
                        />
                      )}
                    </th>
                  );
                })}
                {showRowActions && <th />}
              </tr>
            )}
          </thead>
          <tbody>
            {virtualScroll && virtualRange.start > 0 && (
              <tr aria-hidden="true">
                <td
                  colSpan={columnCount}
                  style={{ height: virtualRange.start * rowHeight, padding: 0, border: 0 }}
                />
              </tr>
            )}
            {visibleRows.map((row, visibleIndex) => {
              const rowIndex = virtualRange.start + visibleIndex;
              const key = getRowKey(row);
              const selected = selection.includes(key);
              const isChecked = checked.includes(key);
              const extraRowProps = rowProps?.(row, rowIndex);
              const groupCollapsed =
                Boolean(groupField) && collapsedGroupKeys.includes(groupByRow.get(key) ?? '');
              return (
                <Fragment key={key}>
                  {groupField && firstGroupByRow.has(key) && (
                    <tr className="mica-grid__group-row" key={`group-${firstGroupByRow.get(key)}`}>
                      <td colSpan={columnCount}>
                        <button
                          type="button"
                          aria-expanded={!groupCollapsed}
                          onClick={() => {
                            const value = firstGroupByRow.get(key)!;
                            setCollapsedGroupKeys(
                              collapsedGroupKeys.includes(value)
                                ? collapsedGroupKeys.filter((item) => item !== value)
                                : [...collapsedGroupKeys, value],
                            );
                          }}
                        >
                          {collapsedGroupKeys.includes(firstGroupByRow.get(key)!) ? (
                            <ChevronRightIcon />
                          ) : (
                            <ChevronDownIcon />
                          )}
                          {renderGroup
                            ? renderGroup(
                                firstGroupByRow.get(key),
                                groupRows.get(firstGroupByRow.get(key)!)!,
                              )
                            : `${String(firstGroupByRow.get(key))} (${groupRows.get(firstGroupByRow.get(key)!)!.length})`}
                        </button>
                      </td>
                    </tr>
                  )}
                  {!groupCollapsed && (
                    <>
                      <tr
                        {...extraRowProps}
                        key={key}
                        className={cx(
                          selected && 'is-selected',
                          selectionMode !== 'none' && 'is-selectable',
                          customStyle(rowStyler?.(row, rowIndex)).className,
                          extraRowProps?.className,
                        )}
                        aria-selected={selectionMode !== 'none' ? selected : undefined}
                        style={{
                          height: rowHeight,
                          ...extraRowProps?.style,
                          ...customStyle(rowStyler?.(row, rowIndex)).style,
                        }}
                        onClick={() => {
                          selectRow(row);
                          onRowClick?.(row, rowIndex);
                        }}
                        onDoubleClick={() => onRowDoubleClick?.(row, rowIndex)}
                        onContextMenu={(event) => onRowContextMenu?.(event, row, rowIndex)}
                      >
                        {showDetailColumn && (
                          <td className="mica-grid__detail-toggle">
                            <button
                              type="button"
                              className="mica-icon-button"
                              aria-label={
                                expandedDetailKeys.includes(key)
                                  ? 'Collapse detail'
                                  : 'Expand detail'
                              }
                              onClick={(event) => {
                                event.stopPropagation();
                                setExpandedDetailKeys(
                                  expandedDetailKeys.includes(key)
                                    ? expandedDetailKeys.filter((item) => item !== key)
                                    : [...expandedDetailKeys, key],
                                );
                              }}
                            >
                              {expandedDetailKeys.includes(key) ? (
                                <ChevronDownIcon />
                              ) : (
                                <ChevronRightIcon />
                              )}
                            </button>
                          </td>
                        )}
                        {rowNumbers && (
                          <td className="mica-grid__row-number">
                            {(pagination ? (pagination.page - 1) * pagination.pageSize : 0) +
                              rowIndex +
                              1}
                          </td>
                        )}
                        {selectionMode === 'multiple' && (
                          <td
                            className="mica-grid__selection mica-grid__fixed"
                            style={{ position: 'sticky', left: 0 }}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              ref={(input) => {
                                if (input) input.indeterminate = indeterminateKeys.includes(key);
                              }}
                              onChange={() => checkRow(row)}
                              onClick={(event) => event.stopPropagation()}
                              aria-label="Select row"
                            />
                          </td>
                        )}
                        {columns.map((column, columnIndex) => {
                          const columnKey = getColumnKey(column, columnIndex);
                          const value = column.field ? getDataValue(row, column.field) : undefined;
                          const isEditing =
                            editMode === 'cell' &&
                            editing?.rowKey === key &&
                            editing.columnKey === columnKey;
                          const isRowEditing = editMode === 'row' && editingRow?.key === key;
                          const canEdit =
                            (editMode === 'cell' || editMode === 'row') &&
                            (column.editable || column.editor);
                          const startEdit = () => {
                            if (!canEdit) return;
                            if (editMode === 'row') beginRowEdit(row, rowIndex);
                            else setEditing({ rowKey: key, columnKey, value });
                          };
                          return (
                            <td
                              key={columnKey}
                              className={cx(
                                column.fixed && 'mica-grid__fixed',
                                canEdit && 'is-editable',
                              )}
                              style={{
                                textAlign: column.align,
                                ...fixedStyle(column, columnIndex),
                                ...customStyle(cellStyler?.(value, row, columnKey, rowIndex)).style,
                              }}
                              onClick={
                                editTrigger === 'click'
                                  ? (event) => {
                                      event.stopPropagation();
                                      startEdit();
                                    }
                                  : () => onCellClick?.(value, row, columnKey, rowIndex)
                              }
                              onDoubleClick={editTrigger === 'doubleClick' ? startEdit : undefined}
                            >
                              {isEditing || isRowEditing ? (
                                <span onClick={(event) => event.stopPropagation()}>
                                  {column.editor ? (
                                    column.editor({
                                      value:
                                        isRowEditing && column.field
                                          ? editingRow?.draft[column.field as keyof T]
                                          : editing?.value,
                                      row,
                                      onChange: (next) => {
                                        if (isRowEditing && column.field)
                                          setEditingRow({
                                            ...editingRow,
                                            draft: { ...editingRow.draft, [column.field]: next },
                                          });
                                        else if (editing) setEditing({ ...editing, value: next });
                                      },
                                      onFinish: isRowEditing ? saveRowEdit : finishEdit,
                                    })
                                  ) : (
                                    <TextBox
                                      bindToForm={false}
                                      size="small"
                                      value={String(
                                        isRowEditing && column.field
                                          ? (editingRow?.draft[column.field as keyof T] ?? '')
                                          : (editing?.value ?? ''),
                                      )}
                                      autoFocus
                                      onChange={(next) => {
                                        if (isRowEditing && column.field)
                                          setEditingRow({
                                            ...editingRow,
                                            draft: { ...editingRow.draft, [column.field]: next },
                                          });
                                        else if (editing) setEditing({ ...editing, value: next });
                                      }}
                                      onBlur={isRowEditing ? undefined : finishEdit}
                                      onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                          if (isRowEditing) saveRowEdit();
                                          else finishEdit();
                                        }
                                        if (event.key === 'Escape') {
                                          if (isRowEditing) cancelRowEdit();
                                          else setEditing(null);
                                        }
                                      }}
                                    />
                                  )}
                                </span>
                              ) : column.render ? (
                                column.render(value, row, rowIndex)
                              ) : (
                                String(value ?? '')
                              )}
                            </td>
                          );
                        })}
                        {showRowActions && (
                          <td
                            className="mica-grid__edit-actions"
                            onClick={(event) => event.stopPropagation()}
                          >
                            {editingRow?.key === key ? (
                              <>
                                <button type="button" onClick={saveRowEdit}>
                                  保存
                                </button>
                                <button type="button" onClick={cancelRowEdit}>
                                  取消
                                </button>
                                {editError && <span role="alert">{editError}</span>}
                              </>
                            ) : (
                              <button type="button" onClick={() => beginRowEdit(row, rowIndex)}>
                                编辑
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                      {renderDetail && expandedDetailKeys.includes(key) && (
                        <tr className="mica-grid__detail-row" key={`detail-${String(key)}`}>
                          <td colSpan={columnCount}>{renderDetail(row, rowIndex)}</td>
                        </tr>
                      )}
                    </>
                  )}
                </Fragment>
              );
            })}
            {virtualScroll && virtualRange.end < pageRows.length && (
              <tr aria-hidden="true">
                <td
                  colSpan={columnCount}
                  style={{
                    height: (pageRows.length - virtualRange.end) * rowHeight,
                    padding: 0,
                    border: 0,
                  }}
                />
              </tr>
            )}
          </tbody>
          {footerRows && footerRows.length > 0 && (
            <tfoot>
              {footerRows.map((footer, footerIndex) => (
                <tr key={footerIndex}>
                  {showDetailColumn && <td />}
                  {rowNumbers && <td className="mica-grid__row-number" />}
                  {selectionMode === 'multiple' && <td className="mica-grid__selection" />}
                  {columns.map((column, columnIndex) => (
                    <td
                      key={getColumnKey(column, columnIndex)}
                      style={{ textAlign: column.align, ...fixedStyle(column, columnIndex) }}
                    >
                      {column.field ? String(getDataValue(footer as T, column.field) ?? '') : ''}
                    </td>
                  ))}
                  {showRowActions && <td />}
                </tr>
              ))}
            </tfoot>
          )}
        </table>
        {!loading && sourceSnapshot.error != null && (
          <div className="mica-grid__empty" role="alert">
            {String(sourceSnapshot.error)}
          </div>
        )}
        {!loading && !sourceSnapshot.error && sortedRows.length === 0 && (
          <div className="mica-grid__empty">{emptyText ?? locale.emptyText}</div>
        )}
        {loading && (
          <div className="mica-grid__loading">
            <LoadingIcon className="mica-spin" /> {locale.loadingText}
          </div>
        )}
      </div>
      {pagination && (
        <Pagination
          className="mica-grid__pagination"
          total={pagination.total ?? (dataSource ? sourceSnapshot.total : sortedRows.length)}
          page={pagination.page}
          pageSize={pagination.pageSize}
          pageSizeOptions={pagination.pageSizeOptions}
          onChange={(page, pageSize) => {
            pagination.onChange(page, pageSize);
            if (dataSource) void dataSource.setQuery({ page, pageSize }).catch(() => undefined);
          }}
        />
      )}
    </div>
  );
}

export const DataGrid = forwardRef(DataGridInner) as <T>(
  props: DataGridProps<T> & { ref?: ForwardedRef<DataGridHandle> },
) => ReactElement;
