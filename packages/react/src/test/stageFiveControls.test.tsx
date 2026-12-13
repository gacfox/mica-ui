import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Calendar,
  ComboGrid,
  ComboTree,
  ComboTreeGrid,
  DataList,
  FileButton,
  GridColumn,
  MaskedBox,
  Slider,
  TagBox,
} from '../index';

describe('Slider enhancements', () => {
  it('selects a range and shows ticks', () => {
    const onChange = vi.fn();
    render(
      <Slider
        range
        defaultValue={[25, 75]}
        ticks={[
          { value: 0, label: '0' },
          { value: 100, label: '100' },
        ]}
        showValue
        onChange={onChange}
      />,
    );
    const start = screen.getByRole('slider', { name: 'Range start' });
    const end = screen.getByRole('slider', { name: 'Range end' });
    fireEvent.change(start, { target: { value: '30' } });
    expect(onChange).toHaveBeenLastCalledWith([30, 75]);
    fireEvent.change(end, { target: { value: '60' } });
    expect(onChange).toHaveBeenLastCalledWith([30, 60]);
    expect(screen.getByText('30 - 60')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('renders vertical sliders', () => {
    const { container } = render(<Slider vertical defaultValue={40} />);
    expect(container.querySelector('.mica-slider')).toHaveClass('is-vertical');
  });
});

describe('DataList enhancements', () => {
  const rows = [
    { id: 1, name: 'Alpha', group: 'A' },
    { id: 2, name: 'Beta', group: 'A' },
    { id: 3, name: 'Gamma', group: 'B' },
  ];

  it('groups, collapses and checks items independently from selection', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onSelectionChange = vi.fn();
    render(
      <DataList
        data={rows}
        rowKey="id"
        groupField="group"
        groupCollapsible
        checkbox
        selectionMode="single"
        onCheckedChange={onCheckedChange}
        onSelectionChange={onSelectionChange}
        renderItem={(row) => row.name}
      />,
    );
    expect(screen.getByRole('button', { name: 'A (2)' })).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Check item 1' }));
    expect(onCheckedChange).toHaveBeenLastCalledWith([1], [rows[0]]);
    expect(onSelectionChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'A (2)' }));
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
    expect(screen.getByText('Gamma')).toBeInTheDocument();
  });
});

describe('FileButton filename', () => {
  it('shows the selected file name', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <FileButton showFileName onChange={onChange}>
        Select
      </FileButton>,
    );
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['content'], 'report.csv', { type: 'text/csv' });
    await user.upload(input, file);
    expect(onChange).toHaveBeenCalledWith([file]);
    expect(screen.getByText('report.csv')).toBeInTheDocument();
  });
});

describe('Calendar and MaskedBox extensions', () => {
  it('renders ISO week numbers', () => {
    render(<Calendar defaultMonth={new Date(2024, 0, 1)} showWeekNumber />);
    expect(screen.getByRole('columnheader', { name: 'Week number' })).toBeInTheDocument();
    expect(screen.getAllByRole('rowheader')).toHaveLength(6);
  });

  it('supports custom token rules and completion callbacks', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(
      <MaskedBox
        aria-label="Code"
        mask="XX-00"
        tokenRules={{ X: /[A-F]/i }}
        onComplete={onComplete}
      />,
    );
    await user.type(screen.getByRole('textbox', { name: 'Code' }), 'af12');
    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveValue('af-12');
    expect(onComplete).toHaveBeenCalledWith('af-12', 'af12');
  });
});

describe('TagBox custom tags', () => {
  it('renders custom tag content', () => {
    render(
      <TagBox
        options={[{ value: 'react', label: 'React' }]}
        defaultValue={['react']}
        renderTag={({ label, remove }) => (
          <span>
            #{label}
            <button type="button" onClick={remove}>
              remove custom
            </button>
          </span>
        )}
      />,
    );
    expect(screen.getByText('#React')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'remove custom' })).toBeInTheDocument();
  });
});

describe('advanced combo selectors', () => {
  const rows = [
    { id: 1, name: 'Alpha', owner: 'Ada' },
    { id: 2, name: 'Beta', owner: 'Grace' },
  ];

  it('filters and multi-selects ComboGrid rows', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ComboGrid rows={rows} rowKey="id" displayField="name" multiple onChange={onChange}>
        <GridColumn field="name" title="Name" />
        <GridColumn field="owner" title="Owner" />
      </ComboGrid>,
    );
    await user.click(screen.getByRole('button', { name: 'Open grid' }));
    await user.type(screen.getByPlaceholderText('搜索'), 'Beta');
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
    await user.click(screen.getByText('Grace'));
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith([2], [rows[1]]));
  });

  it('checks nodes in a multi-select ComboTree', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ComboTree
        multiple
        filterable
        checkbox
        defaultExpandedKeys={['root']}
        onChange={onChange}
        data={[
          {
            key: 'root',
            label: 'Root',
            children: [{ key: 'leaf', label: 'Leaf' }],
          },
        ]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Open tree' }));
    await user.click(screen.getByRole('checkbox', { name: 'Check Leaf' }));
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(
        ['leaf'],
        [expect.objectContaining({ key: 'leaf' })],
      ),
    );
  });

  it('combines TreeGrid hierarchy with filtering and multiple selection', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ComboTreeGrid
        rows={[
          {
            id: 1,
            name: 'Root',
            owner: 'Ada',
            children: [{ id: 2, name: 'Leaf', owner: 'Grace' }],
          },
        ]}
        rowKey="id"
        treeField="name"
        displayField="name"
        multiple
        defaultExpandedKeys={[1]}
        onChange={onChange}
      >
        <GridColumn field="name" title="Name" />
        <GridColumn field="owner" title="Owner" />
      </ComboTreeGrid>,
    );
    await user.click(screen.getByRole('button', { name: 'Open tree grid' }));
    await user.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!);
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith([1], [expect.objectContaining({ id: 1 })]),
    );
  });
});
