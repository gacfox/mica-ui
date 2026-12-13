import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { HTMLAttributes, Key, ReactNode } from 'react';
import { ChevronDownIcon, ChevronRightIcon } from '../internal/icons';
import { cx, getDataValue, useControllableState } from '../internal/utils';
import { DataSource } from '../core/dataSource';
import { useMica } from '../theme/MicaProvider';

export interface DataListProps<T> extends Omit<HTMLAttributes<HTMLUListElement>, 'onSelect'> {
  data?: T[];
  dataSource?: DataSource<T>;
  rowKey: keyof T | ((row: T) => Key);
  renderItem: (row: T, index: number) => ReactNode;
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Key[];
  defaultSelectedKeys?: Key[];
  onSelectionChange?: (keys: Key[], rows: T[]) => void;
  loading?: boolean;
  emptyText?: ReactNode;
  groupField?: keyof T | string;
  renderGroup?: (value: string, rows: T[]) => ReactNode;
  groupCollapsible?: boolean;
  collapsedGroups?: string[];
  defaultCollapsedGroups?: string[];
  onCollapsedGroupsChange?: (groups: string[]) => void;
  checkbox?: boolean | ((row: T) => boolean);
  checkedKeys?: Key[];
  defaultCheckedKeys?: Key[];
  onCheckedChange?: (keys: Key[], rows: T[]) => void;
}

export function DataList<T>({
  data: localData,
  dataSource,
  rowKey,
  renderItem,
  selectionMode = 'none',
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  loading: loadingProp = false,
  emptyText,
  groupField,
  renderGroup,
  groupCollapsible = false,
  collapsedGroups,
  defaultCollapsedGroups = [],
  onCollapsedGroupsChange,
  checkbox = false,
  checkedKeys,
  defaultCheckedKeys = [],
  onCheckedChange,
  className,
  ...props
}: DataListProps<T>) {
  const { locale } = useMica();
  const fallback = useRef<DataSource<T> | null>(null);
  if (!fallback.current)
    fallback.current = new DataSource<T>({ load: async () => ({ rows: [], total: 0 }) });
  const source = dataSource ?? fallback.current;
  const snapshot = useSyncExternalStore(source.subscribe, source.getSnapshot, source.getSnapshot);
  const data = dataSource ? snapshot.rows : (localData ?? []);
  const loading = loadingProp || (dataSource ? snapshot.loading : false);
  useEffect(() => {
    if (dataSource) void dataSource.load().catch(() => undefined);
  }, [dataSource]);
  const getKey = (row: T) => (typeof rowKey === 'function' ? rowKey(row) : (row[rowKey] as Key));
  const [selection, setSelection] = useControllableState({
    value: selectedKeys,
    defaultValue: defaultSelectedKeys,
  });
  const [checked, setChecked] = useControllableState({
    value: checkedKeys,
    defaultValue: defaultCheckedKeys,
    onChange: (keys) =>
      onCheckedChange?.(
        keys,
        data.filter((row) => keys.includes(getKey(row))),
      ),
  });
  const [collapsed, setCollapsed] = useControllableState({
    value: collapsedGroups,
    defaultValue: defaultCollapsedGroups,
    onChange: onCollapsedGroupsChange,
  });

  function select(row: T) {
    const key = getKey(row);
    const next =
      selectionMode === 'single'
        ? [key]
        : selection.includes(key)
          ? selection.filter((item) => item !== key)
          : [...selection, key];
    setSelection(next);
    onSelectionChange?.(
      next,
      data.filter((item) => next.includes(getKey(item))),
    );
  }

  function toggleCheck(row: T) {
    const key = getKey(row);
    const next = checked.includes(key) ? checked.filter((item) => item !== key) : [...checked, key];
    setChecked(next);
  }

  function renderRow(row: T, index: number) {
    const key = getKey(row);
    const selected = selection.includes(key);
    const showCheckbox = typeof checkbox === 'function' ? checkbox(row) : checkbox;
    return (
      <li
        key={key}
        className={cx(
          'mica-data-list__item',
          selected && 'is-selected',
          selectionMode !== 'none' && 'is-selectable',
        )}
        aria-selected={selectionMode !== 'none' ? selected : undefined}
        onClick={() => selectionMode !== 'none' && select(row)}
      >
        {showCheckbox && (
          <input
            type="checkbox"
            className="mica-data-list__checkbox"
            checked={checked.includes(key)}
            aria-label={`Check item ${index + 1}`}
            onClick={(event) => event.stopPropagation()}
            onChange={() => toggleCheck(row)}
          />
        )}
        <div className="mica-data-list__content">{renderItem(row, index)}</div>
      </li>
    );
  }

  const groups = new Map<string, T[]>();
  if (groupField) {
    data.forEach((row) => {
      const value = String(getDataValue(row, groupField) ?? '');
      if (!groups.has(value)) groups.set(value, []);
      groups.get(value)!.push(row);
    });
  }

  return (
    <ul {...props} className={cx('mica-data-list', className)} aria-busy={loading}>
      {!loading &&
        !snapshot.error &&
        (groupField
          ? [...groups.entries()].map(([group, rows]) => {
              const isCollapsed = collapsed.includes(group);
              return (
                <li key={group} className="mica-data-list__group">
                  <button
                    type="button"
                    className="mica-data-list__group-header"
                    aria-label={`${group} (${rows.length})`}
                    aria-expanded={!isCollapsed}
                    onClick={() => {
                      if (!groupCollapsible) return;
                      setCollapsed(
                        isCollapsed
                          ? collapsed.filter((item) => item !== group)
                          : [...collapsed, group],
                      );
                    }}
                  >
                    {groupCollapsible &&
                      (isCollapsed ? (
                        <ChevronRightIcon size={12} />
                      ) : (
                        <ChevronDownIcon size={12} />
                      ))}
                    <span>{renderGroup ? renderGroup(group, rows) : group}</span>
                    <span className="mica-data-list__group-count">{rows.length}</span>
                  </button>
                  {!isCollapsed && (
                    <ul className="mica-data-list__items">
                      {rows.map((row) => renderRow(row, data.indexOf(row)))}
                    </ul>
                  )}
                </li>
              );
            })
          : data.map(renderRow))}
      {loading && <li className="mica-data-list__status">{locale.loadingText}</li>}
      {!loading && snapshot.error != null && (
        <li className="mica-data-list__status" role="alert">
          {String(snapshot.error)}
        </li>
      )}
      {!loading && !snapshot.error && data.length === 0 && (
        <li className="mica-data-list__status">{emptyText ?? locale.emptyText}</li>
      )}
    </ul>
  );
}
