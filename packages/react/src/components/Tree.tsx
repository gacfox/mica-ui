import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  CSSProperties,
  DragEvent as ReactDragEvent,
  HTMLAttributes,
  Key,
  KeyboardEvent,
  ReactNode,
} from 'react';
import { BookIcon, ChevronDownIcon, ChevronRightIcon, FolderIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { TextBox } from './TextBox';

export interface TreeNode {
  key: Key;
  label: ReactNode;
  icon?: ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
  badge?: ReactNode;
  hasChildren?: boolean;
}

export type TreeDropPosition = 'before' | 'inside' | 'after';

export interface TreeProps extends Omit<HTMLAttributes<HTMLUListElement>, 'onSelect' | 'onDrop'> {
  data: TreeNode[];
  expandedKeys?: Key[];
  defaultExpandedKeys?: Key[];
  onExpandedKeysChange?: (keys: Key[]) => void;
  selectedKey?: Key | null;
  defaultSelectedKey?: Key | null;
  onSelect?: (key: Key, node: TreeNode) => void;
  checkbox?: boolean | ((node: TreeNode) => boolean);
  cascadeCheck?: boolean;
  onlyLeafCheck?: boolean;
  checkedKeys?: Key[];
  defaultCheckedKeys?: Key[];
  onCheckedKeysChange?: (keys: Key[]) => void;
  onCheck?: (node: TreeNode, checked: boolean) => void;
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
  onDataChange?: (data: TreeNode[]) => void;
  filterText?: string;
  filter?: (text: string, node: TreeNode) => boolean;
  editable?: boolean;
  onNodeEdit?: (node: TreeNode, label: string) => void;
  draggable?: boolean;
  allowNodeDrop?: (dragNode: TreeNode, dropNode: TreeNode, position: TreeDropPosition) => boolean;
  onNodeDragStart?: (node: TreeNode) => void;
  onNodeDrop?: (dragNode: TreeNode, dropNode: TreeNode, position: TreeDropPosition) => void;
  onNodeDragEnd?: (node: TreeNode) => void;
}

type CheckState = 'checked' | 'unchecked' | 'indeterminate';

export function Tree({
  data,
  expandedKeys,
  defaultExpandedKeys = [],
  onExpandedKeysChange,
  selectedKey,
  defaultSelectedKey = null,
  onSelect,
  checkbox = false,
  cascadeCheck = false,
  onlyLeafCheck = false,
  checkedKeys,
  defaultCheckedKeys = [],
  onCheckedKeysChange,
  onCheck,
  loadChildren,
  onDataChange,
  filterText = '',
  filter,
  editable = false,
  onNodeEdit,
  draggable = false,
  allowNodeDrop,
  onNodeDragStart,
  onNodeDrop,
  onNodeDragEnd,
  className,
  ...props
}: TreeProps) {
  const [innerData, setInnerData] = useState(data);
  useEffect(() => setInnerData(data), [data]);
  const [expanded, setExpanded] = useControllableState({
    value: expandedKeys,
    defaultValue: defaultExpandedKeys,
    onChange: onExpandedKeysChange,
  });
  const [selected, setSelected] = useControllableState<Key | null>({
    value: selectedKey,
    defaultValue: defaultSelectedKey,
  });
  const [checked, setChecked] = useControllableState({
    value: checkedKeys,
    defaultValue: defaultCheckedKeys,
    onChange: onCheckedKeysChange,
  });
  const [focusedKey, setFocusedKey] = useState<Key | null>(selectedKey ?? null);
  const [loadingKeys, setLoadingKeys] = useState<Key[]>([]);
  const [editingKey, setEditingKey] = useState<Key | null>(null);
  const [dragKey, setDragKey] = useState<Key | null>(null);
  const [dropTarget, setDropTarget] = useState<{ key: Key; position: TreeDropPosition } | null>(
    null,
  );
  const nodeRefs = useRef(new Map<Key, HTMLButtonElement>());
  const editingOriginal = useRef<TreeNode | null>(null);
  const draggingNode = useRef<TreeNode | null>(null);
  const parentMap = useMemo(() => {
    const map = new Map<Key, TreeNode | null>();
    const visit = (nodes: TreeNode[], parent?: TreeNode) =>
      nodes.forEach((node) => {
        map.set(node.key, parent ?? null);
        if (node.children) visit(node.children, node);
      });
    visit(innerData);
    return map;
  }, [innerData]);
  const nodeMap = useMemo(() => {
    const map = new Map<Key, TreeNode>();
    const visit = (nodes: TreeNode[]) =>
      nodes.forEach((node) => {
        map.set(node.key, node);
        if (node.children) visit(node.children);
      });
    visit(innerData);
    return map;
  }, [innerData]);
  const expandedSet = useMemo(() => new Set(expanded), [expanded]);
  const checkedSet = useMemo(() => new Set(checked), [checked]);
  const visibleData = useMemo(() => {
    if (!filterText) return innerData;
    const filterNodes = (nodes: TreeNode[]): TreeNode[] =>
      nodes.flatMap((node) => {
        const matches = filter
          ? filter(filterText, node)
          : String(node.label ?? '')
              .toLocaleLowerCase()
              .includes(filterText.toLocaleLowerCase());
        const children = node.children ? filterNodes(node.children) : [];
        return matches || children.length ? [{ ...node, children }] : [];
      });
    return filterNodes(innerData);
  }, [innerData, filterText, filter]);
  const effectiveExpandedSet = filterText ? new Set(nodeMap.keys()) : expandedSet;
  const visibleNodes = useMemo(() => {
    const result: TreeNode[] = [];
    const visit = (nodes: TreeNode[]) =>
      nodes.forEach((node) => {
        result.push(node);
        if (effectiveExpandedSet.has(node.key) && node.children) visit(node.children);
      });
    visit(visibleData);
    return result;
  }, [visibleData, effectiveExpandedSet]);

  function focusNode(key: Key) {
    setFocusedKey(key);
    nodeRefs.current.get(key)?.focus();
  }

  function updateNode(key: Key, update: (node: TreeNode) => TreeNode): TreeNode[] {
    const visit = (nodes: TreeNode[]): TreeNode[] =>
      nodes.map((node) => {
        if (node.key === key) return update(node);
        return node.children ? { ...node, children: visit(node.children) } : node;
      });
    const next = visit(innerData);
    setInnerData(next);
    onDataChange?.(next);
    return next;
  }

  async function toggleNode(node: TreeNode) {
    const hasChildren = node.hasChildren ?? Boolean(node.children?.length);
    if (!hasChildren) return;
    if (!expandedSet.has(node.key) && loadChildren && !node.children?.length) {
      setLoadingKeys((keys) => [...keys, node.key]);
      try {
        const children = await loadChildren(node);
        updateNode(node.key, (current) => ({
          ...current,
          children,
          hasChildren: children.length > 0,
        }));
        setExpanded([...expanded, node.key]);
      } finally {
        setLoadingKeys((keys) => keys.filter((key) => key !== node.key));
      }
    } else {
      setExpanded(
        expandedSet.has(node.key)
          ? expanded.filter((key) => key !== node.key)
          : [...expanded, node.key],
      );
    }
  }

  function select(node: TreeNode) {
    if (node.disabled) return;
    setSelected(node.key);
    setFocusedKey(node.key);
    onSelect?.(node.key, node);
  }

  function checkState(node: TreeNode): CheckState {
    const children = node.children ?? [];
    if (children.length && cascadeCheck) {
      const states = children.map(checkState);
      if (states.every((state) => state === 'checked') && checkedSet.has(node.key))
        return 'checked';
      if (states.every((state) => state === 'unchecked') && !checkedSet.has(node.key))
        return 'unchecked';
      if (states.some((state) => state !== 'unchecked') || checkedSet.has(node.key))
        return 'indeterminate';
    }
    return checkedSet.has(node.key) ? 'checked' : 'unchecked';
  }

  function toggleCheck(node: TreeNode) {
    if (node.disabled) return;
    const nextChecked = !checkedSet.has(node.key);
    const next = new Set(checkedSet);
    const descendants = (current: TreeNode): Key[] => [
      current.key,
      ...(current.children ?? []).flatMap(descendants),
    ];
    const keys = cascadeCheck ? descendants(node) : [node.key];
    keys.forEach((key) => (nextChecked ? next.add(key) : next.delete(key)));
    if (cascadeCheck) {
      let parent = parentMap.get(node.key);
      while (parent) {
        const children = parent.children ?? [];
        if (nextChecked && children.every((child) => next.has(child.key))) next.add(parent.key);
        else next.delete(parent.key);
        parent = parentMap.get(parent.key);
      }
    }
    const nextKeys = [...next];
    setChecked(nextKeys);
    onCheck?.(node, nextChecked);
  }

  function dropPositionFor(event: ReactDragEvent<HTMLDivElement>): TreeDropPosition {
    const rect = event.currentTarget.getBoundingClientRect();
    const offset = event.clientY - rect.top;
    if (offset < rect.height * 0.25) return 'before';
    if (offset > rect.height * 0.75) return 'after';
    return 'inside';
  }

  function canDrop(dragNode: TreeNode, dropNode: TreeNode, position: TreeDropPosition) {
    if (dragNode.key === dropNode.key || dragNode.disabled || dropNode.disabled) return false;
    let ancestor = parentMap.get(dropNode.key);
    while (ancestor) {
      if (ancestor.key === dragNode.key) return false;
      ancestor = parentMap.get(ancestor.key);
    }
    return allowNodeDrop ? allowNodeDrop(dragNode, dropNode, position) : true;
  }

  function moveNode(dragNode: TreeNode, dropNode: TreeNode, position: TreeDropPosition) {
    let removed: TreeNode | undefined;
    const removeSource = (nodes: TreeNode[]): TreeNode[] =>
      nodes.flatMap((node) => {
        if (node.key === dragNode.key) {
          removed = node;
          return [];
        }
        return node.children ? [{ ...node, children: removeSource(node.children) }] : [node];
      });
    let next = removeSource(innerData);
    if (!removed) return;
    const moving = removed;
    const insert = (nodes: TreeNode[]): { nodes: TreeNode[]; inserted: boolean } => {
      if (position === 'inside') {
        return {
          nodes: nodes.map((node) => {
            if (node.key !== dropNode.key) {
              if (!node.children) return node;
              const childResult = insert(node.children);
              return childResult.inserted ? { ...node, children: childResult.nodes } : node;
            }
            return {
              ...node,
              children: [...(node.children ?? []), moving],
              hasChildren: true,
            };
          }),
          inserted: nodes.some((node) => node.key === dropNode.key),
        };
      }
      const result: TreeNode[] = [];
      let inserted = false;
      nodes.forEach((node) => {
        if (node.key === dropNode.key) {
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
        if (!node.children) {
          result.push(node);
          return;
        }
        const childResult = insert(node.children);
        if (childResult.inserted) {
          inserted = true;
          result.push({ ...node, children: childResult.nodes });
        } else {
          result.push(node);
        }
      });
      return { nodes: result, inserted };
    };
    const inserted = insert(next);
    if (!inserted.inserted) return;
    next = inserted.nodes;
    setInnerData(next);
    onDataChange?.(next);
    if (position === 'inside' && !expandedSet.has(dropNode.key)) {
      setExpanded([...expanded, dropNode.key]);
    }
    onNodeDrop?.(dragNode, dropNode, position);
  }

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, node: TreeNode) {
    const index = visibleNodes.findIndex((item) => item.key === node.key);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = visibleNodes[index + 1];
      if (next) focusNode(next.key);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const previous = visibleNodes[index - 1];
      if (previous) focusNode(previous.key);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (!expandedSet.has(node.key)) void toggleNode(node);
      else if (node.children?.[0]) focusNode(node.children[0].key);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (expandedSet.has(node.key)) void toggleNode(node);
      else {
        const parent = parentMap.get(node.key);
        if (parent) focusNode(parent.key);
      }
    } else if (event.key === 'Home') {
      event.preventDefault();
      const first = visibleNodes[0];
      if (first) focusNode(first.key);
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = visibleNodes[visibleNodes.length - 1];
      if (last) focusNode(last.key);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(node);
    }
  }

  function renderNodes(nodes: TreeNode[], level: number): ReactNode {
    return nodes.map((node) => {
      const hasChildren = node.hasChildren ?? Boolean(node.children?.length);
      const isExpanded = effectiveExpandedSet.has(node.key);
      const showCheckbox =
        checkbox &&
        (!onlyLeafCheck || !hasChildren) &&
        (typeof checkbox === 'function' ? checkbox(node) : true);
      const state = checkState(node);
      return (
        <li
          key={node.key}
          role="treeitem"
          aria-level={level}
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-selected={selected === node.key}
          aria-disabled={node.disabled || undefined}
        >
          <div
            className={cx(
              'mica-tree__row',
              selected === node.key && 'is-selected',
              node.disabled && 'is-disabled',
              dragKey === node.key && 'is-dragging',
              dropTarget?.key === node.key && `is-drop-${dropTarget.position}`,
            )}
            style={{ '--mica-tree-level': level - 1 } as CSSProperties}
            draggable={draggable && !node.disabled}
            onDragStart={(event) => {
              if (!draggable || node.disabled) {
                event.preventDefault();
                return;
              }
              draggingNode.current = node;
              setDragKey(node.key);
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('application/x-mica-tree', String(node.key));
              onNodeDragStart?.(node);
            }}
            onDragOver={(event) => {
              const source = draggingNode.current;
              if (!source) return;
              const position = dropPositionFor(event);
              if (!canDrop(source, node, position)) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              setDropTarget({ key: node.key, position });
            }}
            onDragLeave={(event) => {
              if (event.currentTarget.contains(event.relatedTarget as Node)) return;
              setDropTarget((current) => (current?.key === node.key ? null : current));
            }}
            onDrop={(event) => {
              const source = draggingNode.current;
              if (!source) return;
              event.preventDefault();
              const position = dropPositionFor(event);
              if (canDrop(source, node, position)) moveNode(source, node, position);
              draggingNode.current = null;
              setDragKey(null);
              setDropTarget(null);
            }}
            onDragEnd={() => {
              if (draggingNode.current) onNodeDragEnd?.(draggingNode.current);
              draggingNode.current = null;
              setDragKey(null);
              setDropTarget(null);
            }}
          >
            <button
              type="button"
              className="mica-tree__toggle"
              tabIndex={-1}
              aria-label={hasChildren ? (isExpanded ? 'Collapse' : 'Expand') : undefined}
              onClick={() => void toggleNode(node)}
            >
              {hasChildren ? (
                isExpanded ? (
                  <ChevronDownIcon size={12} />
                ) : (
                  <ChevronRightIcon size={12} />
                )
              ) : null}
            </button>
            {showCheckbox && (
              <input
                type="checkbox"
                className="mica-tree__checkbox"
                checked={state === 'checked'}
                ref={(input) => {
                  if (input) input.indeterminate = state === 'indeterminate';
                }}
                disabled={node.disabled}
                aria-label={`Check ${String(node.label)}`}
                onClick={(event) => event.stopPropagation()}
                onChange={() => toggleCheck(node)}
              />
            )}
            {editingKey === node.key ? (
              <TextBox
                bindToForm={false}
                size="small"
                value={String(node.label ?? '')}
                autoFocus
                onChange={(value) =>
                  updateNode(node.key, (current) => ({ ...current, label: value }))
                }
                onBlur={() => {
                  editingOriginal.current = null;
                  setEditingKey(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    onNodeEdit?.(editingOriginal.current ?? node, String(node.label ?? ''));
                    editingOriginal.current = null;
                    setEditingKey(null);
                  }
                  if (event.key === 'Escape') {
                    editingOriginal.current = null;
                    setEditingKey(null);
                  }
                }}
              />
            ) : (
              <button
                type="button"
                className="mica-tree__label"
                ref={(element) => {
                  if (element) nodeRefs.current.set(node.key, element);
                  else nodeRefs.current.delete(node.key);
                }}
                tabIndex={
                  focusedKey === node.key ||
                  (focusedKey == null && level === 1 && node === nodes[0])
                    ? 0
                    : -1
                }
                disabled={node.disabled}
                onClick={() => select(node)}
                onDoubleClick={() => {
                  if (editable) {
                    editingOriginal.current = node;
                    setEditingKey(node.key);
                  }
                }}
                onKeyDown={(event) => handleKeys(event, node)}
              >
                <span className="mica-tree__icon">
                  {node.icon ?? (hasChildren ? <FolderIcon /> : <BookIcon />)}
                </span>
                <span className="mica-tree__text">{node.label}</span>
                {node.badge != null && <span className="mica-tree__badge">{node.badge}</span>}
              </button>
            )}
          </div>
          {loadingKeys.includes(node.key) && <div className="mica-tree__loading">加载中…</div>}
          {hasChildren && isExpanded && (
            <ul role="group">{renderNodes(node.children ?? [], level + 1)}</ul>
          )}
        </li>
      );
    });
  }

  return (
    <ul {...props} role="tree" className={cx('mica-tree', className)}>
      {renderNodes(visibleData, 1)}
    </ul>
  );
}
