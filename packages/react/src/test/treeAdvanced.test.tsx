import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tree, TreeGrid, GridColumn, type TreeNode } from '../index';

const data: TreeNode[] = [
  {
    key: 'root',
    label: 'Root',
    children: [
      { key: 'child', label: 'Child' },
      { key: 'second', label: 'Second' },
    ],
  },
];

interface TreeGridRow {
  id: number;
  name: string;
  hasChildren?: boolean;
  children?: TreeGridRow[];
}

const treeGridRows: TreeGridRow[] = [
  {
    id: 1,
    name: 'Parent',
    children: [
      { id: 2, name: 'First child' },
      { id: 3, name: 'Second child' },
    ],
  },
];

describe('Tree advanced behavior', () => {
  it('cascades checks and tracks indeterminate parents', async () => {
    const user = userEvent.setup();
    render(<Tree data={data} defaultExpandedKeys={['root']} checkbox cascadeCheck />);
    const parent = screen.getByRole('checkbox', { name: 'Check Root' });
    await user.click(parent);
    expect(screen.getByRole('checkbox', { name: 'Check Child' })).toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: 'Check Child' }));
    expect(parent).not.toBeChecked();
    expect(parent).toHaveProperty('indeterminate', true);
  });

  it('lazy loads children on first expansion', async () => {
    const user = userEvent.setup();
    const loadChildren = vi.fn(async () => [{ key: 'loaded', label: 'Loaded child' }]);
    render(
      <Tree
        data={[{ key: 'root', label: 'Root', hasChildren: true }]}
        loadChildren={loadChildren}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Expand' }));
    expect(await screen.findByText('Loaded child')).toBeInTheDocument();
    expect(loadChildren).toHaveBeenCalledTimes(1);
  });

  it('keeps ancestors while filtering and supports keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<Tree data={data} filterText="Child" defaultExpandedKeys={[]} />);
    expect(screen.getByText('Root')).toBeInTheDocument();
    expect(screen.getByText('Child')).toBeInTheDocument();
    await user.click(screen.getByText('Child'));
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: 'Root' })).toHaveFocus();
  });

  it('cascades TreeGrid checks and exposes parent indeterminate state', async () => {
    const user = userEvent.setup();
    const onCheck = vi.fn();
    render(
      <TreeGrid
        rows={treeGridRows}
        rowKey="id"
        treeField="name"
        defaultExpandedKeys={[1]}
        checkbox
        cascadeCheck
        onCheck={onCheck}
      >
        <GridColumn<TreeGridRow> field="name" title="Name" />
      </TreeGrid>,
    );
    const checkboxes = screen.getAllByRole('checkbox');
    const parent = checkboxes[1] as HTMLInputElement;
    const firstChild = checkboxes[2] as HTMLInputElement;
    await user.click(parent);
    expect(firstChild).toBeChecked();
    expect(checkboxes[3]).toBeChecked();
    await user.click(firstChild);
    expect(parent).not.toBeChecked();
    expect((screen.getAllByRole('checkbox')[1] as HTMLInputElement).indeterminate).toBe(true);
    expect(onCheck).toHaveBeenLastCalledWith(treeGridRows[0]?.children?.[0], false);
  });

  it('lazy loads TreeGrid children through hasChildrenField', async () => {
    const user = userEvent.setup();
    const loadChildren = vi.fn(async (): Promise<TreeGridRow[]> => [
      { id: 2, name: 'Loaded child' },
    ]);
    render(
      <TreeGrid
        rows={[{ id: 1, name: 'Remote parent', hasChildren: true }]}
        rowKey="id"
        treeField="name"
        loadChildren={loadChildren}
      >
        <GridColumn<TreeGridRow> field="name" title="Name" />
      </TreeGrid>,
    );
    await user.click(screen.getByRole('button', { name: 'Expand row' }));
    expect(await screen.findByText('Loaded child')).toBeInTheDocument();
    expect(loadChildren).toHaveBeenCalledWith({ id: 1, name: 'Remote parent', hasChildren: true });
    expect(screen.getByRole('button', { name: 'Collapse row' })).toBeInTheDocument();
  });

  it('moves nodes through drag and drop with drop positions', () => {
    const onNodeDrop = vi.fn();
    const onDataChange = vi.fn();
    render(
      <Tree
        data={[
          { key: 'a', label: 'Alpha', children: [{ key: 'a1', label: 'Alpha child' }] },
          { key: 'b', label: 'Beta' },
        ]}
        draggable
        onNodeDrop={onNodeDrop}
        onDataChange={onDataChange}
      />,
    );
    const betaRow = screen.getByText('Beta').closest('.mica-tree__row') as HTMLElement;
    const alphaRow = screen.getByText('Alpha').closest('.mica-tree__row') as HTMLElement;
    alphaRow.getBoundingClientRect = () =>
      ({
        top: 0,
        height: 28,
        bottom: 28,
        left: 0,
        right: 100,
        width: 100,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    const dataTransfer = {
      effectAllowed: '',
      dropEffect: '',
      setData: vi.fn(),
      getData: vi.fn(),
    };
    fireEvent.dragStart(betaRow, { dataTransfer });
    fireEvent.dragOver(alphaRow, { dataTransfer, clientY: 14 });
    fireEvent.drop(alphaRow, { dataTransfer, clientY: 14 });
    expect(onNodeDrop).toHaveBeenCalledWith(
      { key: 'b', label: 'Beta' },
      { key: 'a', label: 'Alpha', children: [{ key: 'a1', label: 'Alpha child' }] },
      'inside',
    );
    expect(onDataChange).toHaveBeenCalled();
    expect(screen.getByText('Alpha').closest('li')).toContainElement(screen.getByText('Beta'));
  });

  it('prevents dropping a node into its own descendant', () => {
    const onDataChange = vi.fn();
    render(
      <Tree data={data} defaultExpandedKeys={['root']} draggable onDataChange={onDataChange} />,
    );
    const rootRow = screen.getByText('Root').closest('.mica-tree__row') as HTMLElement;
    const childRow = screen.getByText('Child').closest('.mica-tree__row') as HTMLElement;
    childRow.getBoundingClientRect = () =>
      ({
        top: 0,
        height: 28,
        bottom: 28,
        left: 0,
        right: 100,
        width: 100,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    const dataTransfer = { effectAllowed: '', dropEffect: '', setData: vi.fn(), getData: vi.fn() };
    fireEvent.dragStart(rootRow, { dataTransfer });
    fireEvent.dragOver(childRow, { dataTransfer, clientY: 14 });
    fireEvent.drop(childRow, { dataTransfer, clientY: 14 });
    expect(onDataChange).not.toHaveBeenCalled();
  });

  it('reorders TreeGrid rows with drag and drop', () => {
    const onNodeDrop = vi.fn();
    const onDataChange = vi.fn();
    const rows = [
      { id: 1, name: 'Alpha', children: [{ id: 2, name: 'Child' }] },
      { id: 3, name: 'Beta' },
    ];
    render(
      <TreeGrid
        rows={rows}
        rowKey="id"
        treeField="name"
        draggable
        onNodeDrop={onNodeDrop}
        onDataChange={onDataChange}
      >
        <GridColumn field="name" title="Name" />
      </TreeGrid>,
    );
    const betaRow = screen.getByText('Beta').closest('tr') as HTMLElement;
    const alphaRow = screen.getByText('Alpha').closest('tr') as HTMLElement;
    alphaRow.getBoundingClientRect = () =>
      ({
        top: 0,
        height: 31,
        bottom: 31,
        left: 0,
        right: 200,
        width: 200,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    const dataTransfer = { effectAllowed: '', dropEffect: '', setData: vi.fn(), getData: vi.fn() };
    fireEvent.dragStart(betaRow, { dataTransfer });
    fireEvent.dragOver(alphaRow, { dataTransfer, clientY: 15 });
    fireEvent.drop(alphaRow, { dataTransfer, clientY: 15 });
    expect(onNodeDrop).toHaveBeenCalledWith(rows[1], rows[0], 'inside');
    expect(onDataChange).toHaveBeenCalled();
    const rowTexts = [...document.querySelectorAll('tbody tr')].map((row) => row.textContent);
    expect(rowTexts).toEqual(['Alpha', 'Child', 'Beta']);
  });

  it('edits a node label inline', async () => {
    const user = userEvent.setup();
    const onNodeEdit = vi.fn();
    render(<Tree data={data} editable onNodeEdit={onNodeEdit} />);
    await user.dblClick(screen.getByText('Root'));
    const input = screen.getByDisplayValue('Root');
    await user.clear(input);
    await user.type(input, 'Renamed{Enter}');
    expect(onNodeEdit).toHaveBeenCalledWith(data[0], 'Renamed');
    expect(screen.getByText('Renamed')).toBeInTheDocument();
  });
});
