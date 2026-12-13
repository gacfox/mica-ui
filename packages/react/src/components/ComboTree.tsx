import { forwardRef, useContext, useRef, useState } from 'react';
import type { Key } from 'react';
import { AnchorPopup } from '../internal/AnchorPopup';
import { ChevronDownIcon, SearchIcon } from '../internal/icons';
import { useControllableState } from '../internal/utils';
import { FieldBindingContext } from './Form';
import { TextBox, type TextBoxProps } from './TextBox';
import { Tree, type TreeNode } from './Tree';

export type ComboTreeValue = Key | Key[] | null;

export interface ComboTreeProps extends Omit<
  TextBoxProps,
  'value' | 'defaultValue' | 'onChange' | 'readOnly'
> {
  data: TreeNode[];
  value?: ComboTreeValue;
  defaultValue?: ComboTreeValue;
  onChange?: (value: ComboTreeValue, node?: TreeNode | TreeNode[]) => void;
  defaultExpandedKeys?: Key[];
  multiple?: boolean;
  checkbox?: boolean;
  cascadeCheck?: boolean;
  onlyLeafCheck?: boolean;
  filterable?: boolean;
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
  closeOnSelect?: boolean;
  maxSelectedLabels?: number;
  selectedCountText?: (count: number) => string;
  searchPlaceholder?: string;
}

function flattenNodes(nodes: TreeNode[]): TreeNode[] {
  return nodes.flatMap((node) => [node, ...(node.children ? flattenNodes(node.children) : [])]);
}

export const ComboTree = forwardRef<HTMLInputElement, ComboTreeProps>(function ComboTree(
  {
    data,
    value,
    defaultValue = null,
    onChange,
    defaultExpandedKeys,
    multiple = false,
    checkbox,
    cascadeCheck = false,
    onlyLeafCheck = false,
    filterable = false,
    loadChildren,
    closeOnSelect,
    maxSelectedLabels,
    selectedCountText,
    searchPlaceholder,
    clearable,
    ...props
  },
  ref,
) {
  const field = useContext(FieldBindingContext);
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const external =
    value !== undefined ? value : field ? (field.value as ComboTreeValue) : undefined;
  const [current, setCurrent] = useControllableState<ComboTreeValue>({
    value: external,
    defaultValue,
  });
  const values = Array.isArray(current) ? current : current == null ? [] : [current];
  const allNodes = flattenNodes(data);
  const labels = values.map((key) => {
    const node = allNodes.find((item) => item.key === key);
    return String(node?.label ?? key);
  });
  const displayValue =
    maxSelectedLabels !== undefined && labels.length > maxSelectedLabels
      ? (selectedCountText?.(labels.length) ?? `已选 ${labels.length} 项`)
      : labels.join(', ');
  const checkable = checkbox ?? multiple;

  function commit(next: ComboTreeValue, selected?: TreeNode | TreeNode[]) {
    setCurrent(next);
    onChange?.(next, selected);
    field?.setValue(next);
  }

  function toggleNode(node: TreeNode) {
    if (!multiple) {
      commit(node.key, node);
      if (closeOnSelect ?? true) setOpen(false);
      return;
    }
    const next = values.includes(node.key)
      ? values.filter((key) => key !== node.key)
      : [...values, node.key];
    const rows = next
      .map((key) => allNodes.find((item) => item.key === key))
      .filter((item): item is TreeNode => Boolean(item));
    commit(next, rows);
    if (closeOnSelect) setOpen(false);
  }

  return (
    <span ref={rootRef} className="mica-combo-tree">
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
            aria-label="Open tree"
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
        matchWidth
      >
        <div className="mica-combo-tree__popup">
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
          <Tree
            data={data}
            defaultExpandedKeys={defaultExpandedKeys}
            filterText={search}
            loadChildren={loadChildren}
            checkbox={checkable}
            cascadeCheck={cascadeCheck}
            onlyLeafCheck={onlyLeafCheck}
            checkedKeys={values}
            onCheckedKeysChange={(keys) => {
              const nodes = keys
                .map((key) => allNodes.find((item) => item.key === key))
                .filter((item): item is TreeNode => Boolean(item));
              commit(multiple ? keys : (keys[0] ?? null), multiple ? nodes : nodes[0]);
              if (!multiple && (closeOnSelect ?? true)) setOpen(false);
            }}
            selectedKey={Array.isArray(current) ? null : current}
            onSelect={(_, node) => toggleNode(node)}
          />
        </div>
      </AnchorPopup>
    </span>
  );
});
