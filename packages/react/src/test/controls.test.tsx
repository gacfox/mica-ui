import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ComboBox, Layout, LayoutPanel, MicaProvider, NumberBox } from '../index';

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'angular', label: 'Angular', disabled: true },
];

describe('ComboBox', () => {
  it('selects an option', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <MicaProvider>
        <ComboBox aria-label="Framework" options={options} onChange={onChange} />
      </MicaProvider>,
    );
    await user.click(screen.getByRole('combobox', { name: 'Framework' }));
    await user.click(screen.getByRole('option', { name: 'React' }));
    expect(onChange).toHaveBeenCalledWith('react');
    expect(screen.getByRole('combobox')).toHaveValue('React');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('filters and supports keyboard selection', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ComboBox options={options} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input, 'vue');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('vue');
  });
});

describe('NumberBox', () => {
  it('steps and formats numbers', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <NumberBox
        aria-label="Amount"
        defaultValue={1}
        step={0.5}
        precision={1}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(screen.getByRole('textbox', { name: 'Amount' })).toHaveValue('1.5');
    expect(onChange).toHaveBeenCalledWith(1.5);
    await user.click(screen.getByRole('button', { name: 'Decrease' }));
    expect(onChange).toHaveBeenCalledWith(1);
  });
});

describe('Layout', () => {
  it('places all five regions', () => {
    render(
      <Layout data-testid="layout" style={{ width: 800, height: 500 }}>
        <LayoutPanel region="north" size={50} title="North" />
        <LayoutPanel region="west" size={180}>
          West
        </LayoutPanel>
        <LayoutPanel region="center">Center</LayoutPanel>
        <LayoutPanel region="east" size={180}>
          East
        </LayoutPanel>
        <LayoutPanel region="south" size={40}>
          South
        </LayoutPanel>
      </Layout>,
    );
    expect(screen.getByTestId('layout')).toHaveStyle({
      gridTemplateColumns: '180px minmax(0, 1fr) 180px',
    });
    expect(screen.getByText('Center').closest('.mica-layout__panel')).toHaveStyle({
      gridArea: 'center',
    });
  });
});
