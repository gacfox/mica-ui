import { useEffect, useMemo, useRef, useState } from 'react';
import type { HTMLAttributes, Key, ReactNode } from 'react';
import { BookIcon, FolderIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { Menu, MenuItem, SubMenu } from './Menu';
import { Popover } from './Popover';
import { Tree, type TreeNode } from './Tree';

export interface SideMenuProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  data: TreeNode[];
  collapsed?: boolean;
  selectedKey?: Key | null;
  defaultSelectedKey?: Key | null;
  onSelect?: (key: Key, node: TreeNode) => void;
  expandedKeys?: Key[];
  defaultExpandedKeys?: Key[];
  onExpandedKeysChange?: (keys: Key[]) => void;
}

function nodeLabel(node: TreeNode): string {
  return typeof node.label === 'string' || typeof node.label === 'number'
    ? String(node.label)
    : String(node.key);
}

function collectExpanded(nodes: TreeNode[]): Key[] {
  return nodes.flatMap((node) => [
    node.key,
    ...(node.children ? collectExpanded(node.children) : []),
  ]);
}

export function SideMenu({
  data,
  collapsed = false,
  selectedKey,
  defaultSelectedKey = null,
  onSelect,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedKeysChange,
  className,
  ...props
}: SideMenuProps) {
  const [selected, setSelected] = useControllableState<Key | null>({
    value: selectedKey,
    defaultValue: defaultSelectedKey,
  });
  const [activeNode, setActiveNode] = useState<TreeNode | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const nodeMap = useMemo(() => {
    const map = new Map<Key, TreeNode>();
    const visit = (nodes: TreeNode[]) =>
      nodes.forEach((node) => {
        map.set(node.key, node);
        if (node.children) visit(node.children);
      });
    visit(data);
    return map;
  }, [data]);

  function selectNode(key: Key, node: TreeNode) {
    setSelected(key);
    onSelect?.(key, node);
  }

  function openNode(node: TreeNode, anchor: HTMLElement) {
    window.clearTimeout(closeTimer.current);
    anchorRef.current = anchor;
    setActiveNode(node);
  }

  function scheduleClose() {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActiveNode(null), 180);
  }

  function renderMenuNodes(nodes: TreeNode[], depth = 0): ReactNode {
    return nodes.map((node) => {
      const icon = node.icon ?? (node.children?.length ? <FolderIcon /> : <BookIcon />);
      if (node.children?.length) {
        return (
          <SubMenu key={node.key} title={node.label} icon={icon} disabled={node.disabled}>
            {renderMenuNodes(node.children, depth + 1)}
          </SubMenu>
        );
      }
      return (
        <MenuItem key={node.key} value={node.key} icon={icon} disabled={node.disabled}>
          {node.label}
        </MenuItem>
      );
    });
  }

  return (
    <nav
      {...props}
      className={cx('mica-side-menu', collapsed && 'is-collapsed', className)}
      aria-label="Side navigation"
    >
      {collapsed ? (
        <>
          <ul className="mica-side-menu__roots">
            {data.map((node) => {
              const hasChildren = Boolean(node.children?.length);
              return (
                <li key={node.key}>
                  <button
                    type="button"
                    className={cx(
                      'mica-side-menu__root',
                      selected === node.key && 'is-selected',
                      node.disabled && 'is-disabled',
                    )}
                    title={nodeLabel(node)}
                    aria-label={nodeLabel(node)}
                    aria-haspopup={hasChildren ? 'menu' : undefined}
                    aria-expanded={hasChildren ? activeNode?.key === node.key : undefined}
                    disabled={node.disabled}
                    onPointerEnter={(event) => {
                      if (hasChildren) openNode(node, event.currentTarget);
                    }}
                    onPointerLeave={scheduleClose}
                    onFocus={(event) => {
                      if (hasChildren) openNode(node, event.currentTarget);
                    }}
                    onBlur={scheduleClose}
                    onClick={(event) => {
                      if (hasChildren) openNode(node, event.currentTarget);
                      else selectNode(node.key, node);
                    }}
                    onKeyDown={(event) => {
                      if (!hasChildren) return;
                      if (
                        event.key === 'Enter' ||
                        event.key === ' ' ||
                        event.key === 'ArrowRight'
                      ) {
                        event.preventDefault();
                        openNode(node, event.currentTarget);
                      }
                    }}
                  >
                    <span className="mica-side-menu__root-icon">
                      {node.icon ?? (hasChildren ? <FolderIcon /> : <BookIcon />)}
                    </span>
                    {node.badge != null && (
                      <span className="mica-side-menu__dot" aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <Popover
            open={activeNode != null}
            anchorRef={anchorRef}
            placement="right-start"
            onClose={() => setActiveNode(null)}
            className="mica-side-menu__popup"
          >
            {activeNode && (
              <div
                onPointerEnter={() => window.clearTimeout(closeTimer.current)}
                onPointerLeave={scheduleClose}
              >
                <div className="mica-side-menu__popup-title">{activeNode.label}</div>
                <Menu
                  onItemClick={(key) => {
                    const node = nodeMap.get(key);
                    if (!node) return;
                    selectNode(key, node);
                    setActiveNode(null);
                  }}
                >
                  {activeNode.children?.length ? (
                    renderMenuNodes(activeNode.children)
                  ) : (
                    <MenuItem value={activeNode.key}>{activeNode.label}</MenuItem>
                  )}
                </Menu>
              </div>
            )}
          </Popover>
        </>
      ) : (
        <Tree
          data={data}
          selectedKey={selected}
          onSelect={selectNode}
          expandedKeys={expandedKeys}
          defaultExpandedKeys={defaultExpandedKeys ?? collectExpanded(data.slice(0, 1))}
          onExpandedKeysChange={onExpandedKeysChange}
        />
      )}
    </nav>
  );
}
