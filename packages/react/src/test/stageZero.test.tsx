import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DataGrid,
  DataSource,
  DateBox,
  Draggable,
  Droppable,
  GridColumn,
  TreeGrid,
} from '../index';

interface NodeRow {
  id: number;
  name: string;
  children?: NodeRow[];
}
const treeRows: NodeRow[] = [
  { id: 1, name: 'B parent', children: [{ id: 11, name: 'A child' }] },
  { id: 2, name: 'A parent', children: [{ id: 21, name: 'Z child' }] },
];

afterEach(() => {
  Reflect.deleteProperty(document, 'elementFromPoint');
  vi.unstubAllGlobals();
});

function capture(element: HTMLElement) {
  Object.assign(element, {
    setPointerCapture: vi.fn(),
    releasePointerCapture: vi.fn(),
    hasPointerCapture: () => true,
  });
}

describe('stage zero fixes', () => {
  it('renders remote TreeGrid rows without losing hierarchy', async () => {
    const source = new DataSource<NodeRow>({ load: async () => ({ rows: treeRows, total: 2 }) });
    render(
      <TreeGrid dataSource={source} rowKey="id" treeField="name" defaultExpandedKeys={[1]}>
        <GridColumn<NodeRow> field="name" title="Name" />
      </TreeGrid>,
    );
    expect(await screen.findByText('A child')).toBeInTheDocument();
    expect(screen.getByText('B parent')).toBeInTheDocument();
  });

  it('sorts TreeGrid siblings instead of flattening parent-child order', async () => {
    const user = userEvent.setup();
    render(
      <TreeGrid rows={treeRows} rowKey="id" treeField="name" defaultExpandedKeys={[1, 2]}>
        <GridColumn<NodeRow> field="name" title="Name" sortable />
      </TreeGrid>,
    );
    await user.click(screen.getByRole('button', { name: 'Name' }));
    const rows = document.querySelectorAll('tbody tr');
    expect(rows[0]).toHaveTextContent('A parent');
    expect(rows[1]).toHaveTextContent('Z child');
    expect(rows[2]).toHaveTextContent('B parent');
    expect(rows[3]).toHaveTextContent('A child');
  });

  it('uses the measured scroll viewport for virtual rows', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private callback: () => void) {}
        observe = observe;
        disconnect = disconnect;
      },
    );
    const rows = Array.from({ length: 100 }, (_, id) => ({ id, name: `Row ${id}` }));
    render(
      <DataGrid rows={rows} rowKey="id" virtualScroll style={{ height: '100%' }}>
        <GridColumn field="name" title="Name" />
      </DataGrid>,
    );
    const viewport = document.querySelector('.mica-grid__scroll') as HTMLElement;
    Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: 100 });
    expect(observe).toHaveBeenCalledWith(viewport);
    expect(document.querySelectorAll('tbody tr').length).toBeLessThan(20);
  });

  it('connects pointer Draggable and Droppable', () => {
    const onMicaDrop = vi.fn();
    const onDragEnter = vi.fn();
    const onDragLeave = vi.fn();
    const onDragEnd = vi.fn();
    const onPositionChange = vi.fn();
    render(
      <>
        <Draggable
          data={{ 'text/plain': 'Mica' }}
          onPositionChange={onPositionChange}
          onDragEnd={onDragEnd}
        >
          Drag
        </Draggable>
        <Droppable
          accept={['text/plain']}
          onMicaDrop={onMicaDrop}
          onDragEnter={onDragEnter}
          onDragLeave={onDragLeave}
        >
          Drop here
        </Droppable>
      </>,
    );
    const source = screen.getByText('Drag');
    const target = screen.getByText('Drop here');
    capture(source);
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: () => target,
    });
    fireEvent.pointerDown(source, { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(source, { pointerId: 1, clientX: 20, clientY: 20 });
    fireEvent.pointerUp(source, { pointerId: 1 });
    expect(onPositionChange).toHaveBeenCalledWith({ x: 20, y: 20 });
    expect(onDragEnter).toHaveBeenCalledWith({ 'text/plain': 'Mica' });
    expect(onDragLeave).toHaveBeenCalledWith({ 'text/plain': 'Mica' });
    expect(onDragEnd).toHaveBeenCalledWith({ x: 20, y: 20 });
    expect(onMicaDrop).toHaveBeenCalledWith({ 'text/plain': 'Mica' });
  });

  it('handles direct Mica drop events', () => {
    const onMicaDrop = vi.fn();
    render(
      <Droppable accept={['text/plain']} onMicaDrop={onMicaDrop}>
        Target
      </Droppable>,
    );
    fireEvent(
      screen.getByText('Target'),
      new CustomEvent('mica:drag-drop', {
        detail: { data: { 'text/plain': 'direct' }, clientX: 0, clientY: 0, accept: vi.fn() },
      }),
    );
    expect(onMicaDrop).toHaveBeenCalledWith({ 'text/plain': 'direct' });
  });

  it('reverts position when a drop is not accepted', () => {
    const onPositionChange = vi.fn();
    render(
      <>
        <Draggable revert data={{ 'text/plain': 'Mica' }} onPositionChange={onPositionChange}>
          Drag
        </Draggable>
        <Droppable accept={['application/json']} onMicaDrop={vi.fn()}>
          Drop here
        </Droppable>
      </>,
    );
    const source = screen.getByText('Drag');
    capture(source);
    Object.defineProperty(document, 'elementFromPoint', {
      configurable: true,
      value: () => screen.getByText('Drop here'),
    });
    fireEvent.pointerDown(source, { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(source, { pointerId: 1, clientX: 40, clientY: 30 });
    fireEvent.pointerUp(source, { pointerId: 1 });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 0, y: 0 });
  });

  it('supports custom date parsers and preserves invalid text', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const parse = (text: string) => {
      const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
      return match ? new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1])) : null;
    };
    render(
      <DateBox
        format={(date) =>
          `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`
        }
        parse={parse}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole('textbox');
    await user.type(input, 'invalid');
    await user.tab();
    expect(input).toHaveValue('invalid');
    expect(screen.getByRole('alert')).toHaveTextContent('日期格式不正确');
    expect(onChange).not.toHaveBeenCalled();
    await user.clear(input);
    await user.type(input, '02/03/2024');
    await user.tab();
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 2, 2));
  });
});
