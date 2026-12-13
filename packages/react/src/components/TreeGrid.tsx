import {
  Children,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { DragEvent as ReactDragEvent, Key, ReactElement, ReactNode } from 'react';
import { ChevronDownIcon, ChevronRightIcon } from '../internal/icons';
import { cx, getDataValue, useControllableState } from '../internal/utils';
import { DataSource } from '../core/dataSource';
import { DataGrid, type DataGridProps, type GridColumnProps, type GridSort } from './DataGrid';
import { useMica } from '../theme/MicaProvider';
import type { TreeDropPosition } from './Tree';

export interface TreeGridProps<T> extends Omit<
  DataGridProps<T>,
  'rows' | 'children' | 'pagination'
> {
  rows?: T[];
  children?: ReactNode;
  treeField: keyof T | string;
  childrenField?: keyof T | string;
  expandedKeys?: Key[];
  defaultExpandedKeys?: Key[];
  onExpandedKeysChange?: (keys: Key[]) => void;
  checkbox?: boolean;
  cascadeCheck?: boolean;
  checkedKeys?: Key[];
  defaultCheckedKeys?: Key[];
  onCheckedKeysChange?: (keys: Key[]) => void;
  onCheck?: (row: T, checked: boolean) => void;
  loadChildren?: (row: T) => Promise<T[]>;
  onDataChange?: (rows: T[]) => void;
  hasChildrenField?: keyof T | string;
  draggable?: boolean;
  allowNodeDrop?: (dragRow: T, dropRow: T, position: TreeDropPosition) => boolean;
  onNodeDragStart?: (row: T) => void;
  onNodeDrop?: (dragRow: T, dropRow: T, position: TreeDropPosition) => void;
  onNodeDragEnd?: (row: T) => void;
}

export function TreeGrid<T>({
  rows: rowData,
  children,
  columns: columnConfig,
  treeField,
  childrenField = 'children',
  expandedKeys,
  defaultExpandedKeys = [],
  onExpandedKeysChange,
  dataSource,
  sort,
  defaultSort = null,
  onSortChange,
  filters,
  defaultFilters = {},
  onFiltersChange,
  checkbox = false,
  cascadeCheck = false,
  checkedKeys,
  defaultCheckedKeys,
  onCheckedKeysChange,
  onCheck,
  loadChildren,
  onDataChange,
  hasChildrenField = 'hasChildren',
  draggable = false,
  allowNodeDrop,
  onNodeDragStart,
  onNodeDrop,
  onNodeDragEnd,
  ...props
}: TreeGridProps<T>) {
  const { locale } = useMica();
  const fallback = useRef<DataSource<T> | null>(null);
  if (!fallback.current)
    fallback.current = new DataSource<T>({ load: async () => ({ rows: [], total: 0 }) });
  const source = dataSource ?? fallback.current;
  const sourceSnapshot = useSyncExternalStore(
    source.subscribe,
    source.getSnapshot,
    source.getSnapshot,
  );
  const [innerRows, setInnerRows] = useState<T[]>(
    dataSource ? sourceSnapshot.rows : (rowData ?? []),
  );
  useEffect(() => {
    setInnerRows(dataSource ? sourceSnapshot.rows : (rowData ?? []));
  }, [dataSource, sourceSnapshot.rows, rowData]);
  const rows = innerRows;
  useEffect(() => {
    if (dataSource) void dataSource.load().catch(() => undefined);
  }, [dataSource]);
  const [expanded, setExpanded] = useControllableState({
    value: expandedKeys,
    defaultValue: defaultExpandedKeys,
    onChange: onExpandedKeysChange,
  });
  const [currentSort, setCurrentSort] = useControllableState<GridSort | GridSort[] | null>({
    value: sort,
    defaultValue: defaultSort,
    onChange: onSortChange,
  });
  const sortList = currentSort ? (Array.isArray(currentSort) ? currentSort : [currentSort]) : [];
  const [currentFilters, setCurrentFilters] = useControllableState({
    value: filters,
    defaultValue: defaultFilters,
    onChange: onFiltersChange,
  });
  const [checked, setChecked] = useControllableState({
    value: checkedKeys,
    defaultValue: defaultCheckedKeys ?? [],
    onChange: onCheckedKeysChange,
  });
  const [loadingKeys, setLoadingKeys] = useState<Key[]>([]);
  const [dragKey, setDragKey] = useState<Key | null>(null);
  const [dropTarget, setDropTarget] = useState<{ key: Key; position: TreeDropPosition } | null>(
    null,
  );
  const draggingRow = useRef<T | null>(null);
  const sourceRows = useRef(new WeakMap<object, T>());
  const originalRow = (row: T): T => sourceRows.current.get(row as unknown as object) ?? row;
  const columns = Children.toArray(children)
    .filter((child): child is ReactElement<GridColumnProps<T>> =>
      isValidElement<GridColumnProps<T>>(child),
    )
    .map((child) => child.props);
  const allColumns = columnConfig ?? columns;
  const getRowKey = (row: T): Key =>
    typeof props.rowKey === 'function' ? props.rowKey(row) : (row[props.rowKey] as Key);
  const parentMap = useMemo(() => {
    const map = new Map<Key, T | null>();
    const visit = (nodes: T[], parent: T | null = null) =>
      nodes.forEach((row) => {
        map.set(getRowKey(row), parent);
        const children = getDataValue(row, childrenField) as T[] | undefined;
        if (children) visit(children, row);
      });
    visit(rows);
    return map;
  }, [rows, childrenField]);

  function dropPositionFor(event: ReactDragEvent<HTMLTableRowElement>): TreeDropPosition {
    const rect = event.currentTarget.getBoundingClientRect();
    const offset = event.clientY - rect.top;
    if (offset < rect.height * 0.25) return 'before';
    if (offset > rect.height * 0.75) return 'after';
    return 'inside';
  }

  function canDrop(dragRow: T, dropRow: T, position: TreeDropPosition) {
    if (getRowKey(dragRow) === getRowKey(dropRow)) return false;
    let ancestor = parentMap.get(getRowKey(dropRow));
    while (ancestor) {
      if (getRowKey(ancestor) === getRowKey(dragRow)) return false;
      ancestor = parentMap.get(getRowKey(ancestor));
    }
    return allowNodeDrop ? allowNodeDrop(dragRow, dropRow, position) : true;
  }

  function moveRow(dragRow: T, dropRow: T, position: TreeDropPosition) {
    let removed: T | undefined;
    const removeSource = (nodes: T[]): T[] =>
      nodes.flatMap((node) => {
        if (getRowKey(node) === getRowKey(dragRow)) {
          removed = node;
          return [];
        }
        const children = getDataValue(node, childrenField) as T[] | undefined;
        return children ? [{ ...node, [childrenField]: removeSource(children) }] : [node];
      });
    let next = removeSource(innerRows);
    if (!removed) return;
    const moving = removed;
    const insert = (nodes: T[]): { nodes: T[]; inserted: boolean } => {
      if (position === 'inside') {
        return {
          nodes: nodes.map((node) => {
            if (getRowKey(node) !== getRowKey(dropRow)) {
              const children = getDataValue(node, childrenField) as T[] | undefined;
              if (!children) return node;
              const result = insert(children);
              return result.inserted ? { ...node, [childrenField]: result.nodes } : node;
            }
            const children = getDataValue(node, childrenField) as T[] | undefined;
            return {
              ...node,
              [childrenField]: [...(children ?? []), moving],
              [hasChildrenField]: true,
            };
          }),
          inserted: nodes.some((node) => getRowKey(node) === getRowKey(dropRow)),
        };
      }
      const result: T[] = [];
      let inserted = false;
      nodes.forEach((node) => {
        if (getRowKey(node) === getRowKey(dropRow)) {
          if (position === 'before') {
            result.push(moving);
            inserted = true;
          }
          result.push(node);
          if (position === 'after') {
            result.push(moving);
            inserted = true;
          }
          return;
        }
        const children = getDataValue(node, childrenField) as T[] | undefined;
        if (!children) {
          result.push(node);
          return;
        }
        const childResult = insert(children);
        if (childResult.inserted) {
          inserted = true;
          result.push({ ...node, [childrenField]: childResult.nodes });
        } else {
          result.push(node);
        }
      });
      return { nodes: result, inserted };
    };
    const inserted = insert(next);
    if (!inserted.inserted) return;
    next = inserted.nodes;
    setInnerRows(next);
    onDataChange?.(next);
    if (position === 'inside' && !expanded.includes(getRowKey(dropRow))) {
      setExpanded([...expanded, getRowKey(dropRow)]);
    }
    onNodeDrop?.(dragRow, dropRow, position);
  }

  const checkedSet = useMemo(() => new Set(checked), [checked]);
  const indeterminateKeys = useMemo(() => {
    const result = new Set<Key>();
    parentMap.forEach((parent) => {
      if (!parent) return;
      const descendants = (node: T): T[] => {
        const children = getDataValue(node, childrenField) as T[] | undefined;
        return (children ?? []).flatMap((child) => [child, ...descendants(child)]);
      };
      const leaves = descendants(parent);
      if (
        leaves.some((child) => checkedSet.has(getRowKey(child))) &&
        !leaves.every((child) => checkedSet.has(getRowKey(child)))
      ) {
        result.add(getRowKey(parent));
      }
    });
    return [...result];
  }, [parentMap, checkedSet, childrenField]);
  const getColumnKey = (column: GridColumnProps<T>, index: number) =>
    column.columnKey ?? (column.field !== undefined ? String(column.field) : `column-${index}`);

  const visibleRows = useMemo(() => {
    if (dataSource) return rows;
    const remember = (next: T, original: T): T => {
      if (typeof next === 'object' && next !== null) {
        const source =
          typeof original === 'object' && original !== null
            ? (sourceRows.current.get(original) ?? original)
            : original;
        sourceRows.current.set(next, source);
      }
      return next;
    };
    const hasFilters = allColumns.some((column, index) => {
      const filterValue = currentFilters[getColumnKey(column, index)];
      return filterValue != null && filterValue !== '';
    });
    const matches = (row: T) =>
      allColumns.every((column, index) => {
        const filterValue = currentFilters[getColumnKey(column, index)];
        if (filterValue == null || filterValue === '') return true;
        const value = column.field ? getDataValue(row, column.field) : undefined;
        return column.filter
          ? column.filter(value, row, filterValue)
          : String(value ?? '')
              .toLocaleLowerCase()
              .includes(String(filterValue).toLocaleLowerCase());
      });
    const filterNodes = (nodes: T[]): T[] => {
      if (!hasFilters) return nodes;
      return nodes.flatMap((row) => {
        const childRows = getDataValue(row, childrenField) as T[] | undefined;
        const filteredChildren = childRows ? filterNodes(childRows) : [];
        if (!matches(row) && filteredChildren.length === 0) return [];
        return [remember({ ...row, [childrenField]: filteredChildren }, row)];
      });
    };
    const sortNodes = (nodes: T[]): T[] => {
      if (!sortList.length) return nodes;
      const sorted = [...nodes];
      const sortItem = sortList[0]!;
      const sortColumn = allColumns.find(
        (column, index) => getColumnKey(column, index) === sortItem.field,
      );
      sorted.sort((left, right) => {
        const result = sortColumn?.sorter
          ? sortColumn.sorter(left, right)
          : (() => {
              const leftValue = getDataValue(left, sortItem.field);
              const rightValue = getDataValue(right, sortItem.field);
              return typeof leftValue === 'number' && typeof rightValue === 'number'
                ? leftValue - rightValue
                : String(leftValue ?? '').localeCompare(String(rightValue ?? ''), locale.locale, {
                    numeric: true,
                  });
            })();
        return sortItem.order === 'ascend' ? result : -result;
      });
      return sorted.map((row) => {
        const childRows = getDataValue(row, childrenField) as T[] | undefined;
        return childRows?.length
          ? remember({ ...row, [childrenField]: sortNodes(childRows) }, row)
          : row;
      });
    };
    return sortNodes(filterNodes(rows));
  }, [rows, allColumns, currentFilters, currentSort, childrenField, dataSource, locale.locale]);

  const flatRows: Array<{ row: T; level: number; hasChildren: boolean }> = [];
  const visit = (nodes: T[], level: number) => {
    nodes.forEach((row) => {
      const children = getDataValue(row, childrenField) as T[] | undefined;
      const hasChildren = Boolean(children?.length) || getDataValue(row, hasChildrenField) === true;
      flatRows.push({ row, level, hasChildren });
      if (hasChildren && expanded.includes(getRowKey(row))) visit(children!, level + 1);
    });
  };
  visit(visibleRows, 0);
  const metaByRow = useMemo(() => new Map(flatRows.map((item) => [item.row, item])), [flatRows]);
  const enhancedColumns = allColumns.map((column, index) => {
    const key = getColumnKey(column, index);
    if (key !== String(treeField)) return column;
    return {
      ...column,
      render: (value: unknown, row: T, rowIndex: number) => {
        const meta = metaByRow.get(row) ?? { level: 0, hasChildren: false };
        const key = getRowKey(row);
        const isExpanded = expanded.includes(key);
        return (
          <span className="mica-tree-grid__cell" style={{ paddingLeft: meta.level * 18 }}>
            <button
              type="button"
              className="mica-tree__toggle"
              aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
              onClick={(event) => {
                event.stopPropagation();
                if (!meta.hasChildren) return;
                const sourceRow = originalRow(row);
                if (
                  loadChildren &&
                  !isExpanded &&
                  !(getDataValue(sourceRow, childrenField) as T[] | undefined)?.length
                ) {
                  setLoadingKeys((keys) => [...keys, key]);
                  void loadChildren(sourceRow)
                    .then((children) => {
                      const visit = (nodes: T[]): T[] =>
                        nodes.map((item) => {
                          if (getRowKey(item) === key)
                            return {
                              ...item,
                              [childrenField]: children,
                              [hasChildrenField]: children.length > 0,
                            };
                          const childRows = getDataValue(item, childrenField) as T[] | undefined;
                          return childRows ? { ...item, [childrenField]: visit(childRows) } : item;
                        });
                      const next = visit(innerRows);
                      setInnerRows(next);
                      onDataChange?.(next);
                      setExpanded([...expanded, key]);
                    })
                    .catch(() => undefined)
                    .finally(() => setLoadingKeys((keys) => keys.filter((item) => item !== key)));
                } else {
                  const next = isExpanded
                    ? expanded.filter((item) => item !== key)
                    : [...expanded, key];
                  setExpanded(next);
                }
              }}
            >
              {meta.hasChildren ? (
                isExpanded ? (
                  <ChevronDownIcon size={12} />
                ) : (
                  <ChevronRightIcon size={12} />
                )
              ) : null}
            </button>
            {loadingKeys.includes(key) && <span className="mica-tree-grid__loading">加载中…</span>}
            {column.render ? column.render(value, row, rowIndex) : String(value ?? '')}
          </span>
        );
      },
    };
  });
  return (
    <DataGrid
      {...props}
      dataSource={dataSource}
      rows={flatRows.map((item) => item.row)}
      columns={enhancedColumns}
      rowProps={(row, rowIndex) => {
        const existing = props.rowProps?.(row, rowIndex) ?? {};
        const sourceRow = originalRow(row);
        const key = getRowKey(sourceRow);
        return {
          ...existing,
          draggable: draggable || existing.draggable,
          className: cx(
            existing.className,
            dragKey === key && 'is-dragging',
            dropTarget?.key === key && `is-drop-${dropTarget.position}`,
          ),
          onDragStart: (event) => {
            existing.onDragStart?.(event);
            if (event.defaultPrevented) return;
            draggingRow.current = sourceRow;
            setDragKey(key);
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('application/x-mica-tree-grid', String(key));
            onNodeDragStart?.(sourceRow);
          },
          onDragOver: (event) => {
            existing.onDragOver?.(event);
            const source = draggingRow.current;
            if (!source) return;
            const position = dropPositionFor(event);
            if (!canDrop(source, sourceRow, position)) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
            setDropTarget({ key, position });
          },
          onDragLeave: (event) => {
            existing.onDragLeave?.(event);
            if (event.currentTarget.contains(event.relatedTarget as Node)) return;
            setDropTarget((current) => (current?.key === key ? null : current));
          },
          onDrop: (event) => {
            existing.onDrop?.(event);
            const source = draggingRow.current;
            if (!source) return;
            event.preventDefault();
            const position = dropPositionFor(event);
            if (canDrop(source, sourceRow, position)) moveRow(source, sourceRow, position);
            draggingRow.current = null;
            setDragKey(null);
            setDropTarget(null);
          },
          onDragEnd: (event) => {
            existing.onDragEnd?.(event);
            if (draggingRow.current) onNodeDragEnd?.(draggingRow.current);
            draggingRow.current = null;
            setDragKey(null);
            setDropTarget(null);
          },
        };
      }}
      sort={currentSort}
      onSortChange={(next) => {
        setCurrentSort(next);
        if (dataSource && next)
          void dataSource
            .setQuery({ sorts: next ? (Array.isArray(next) ? next : [next]) : [] })
            .catch(() => undefined);
      }}
      filters={currentFilters}
      onFiltersChange={(next) => {
        setCurrentFilters(next);
        if (dataSource) void dataSource.setQuery({ filters: next }).catch(() => undefined);
      }}
      localSort={false}
      localFilter={false}
      selectionMode={checkbox ? 'multiple' : props.selectionMode}
      checkOnSelect={false}
      selectOnCheck={false}
      checkedKeys={checked}
      indeterminateKeys={indeterminateKeys}
      onCheckedKeysChange={setChecked}
      onBeforeCheck={(row, _key, isChecked) => {
        const sourceRow = originalRow(row);
        if (props.onBeforeCheck && !props.onBeforeCheck(sourceRow, getRowKey(sourceRow), isChecked))
          return false;
        if (!cascadeCheck) return true;
        const next = new Set(checkedSet);
        const descendants = (current: T): Key[] => [
          getRowKey(current),
          ...((getDataValue(current, childrenField) as T[] | undefined) ?? []).flatMap(descendants),
        ];
        descendants(sourceRow).forEach((key) => (isChecked ? next.add(key) : next.delete(key)));
        let parent = parentMap.get(getRowKey(sourceRow));
        while (parent) {
          const children = getDataValue(parent, childrenField) as T[] | undefined;
          if (isChecked && children?.every((child) => next.has(getRowKey(child))))
            next.add(getRowKey(parent));
          else next.delete(getRowKey(parent));
          parent = parentMap.get(getRowKey(parent));
        }
        setChecked([...next]);
        onCheck?.(sourceRow, isChecked);
        return false;
      }}
      onCheck={
        cascadeCheck ? undefined : (row, isChecked) => onCheck?.(originalRow(row), isChecked)
      }
    />
  );
}
