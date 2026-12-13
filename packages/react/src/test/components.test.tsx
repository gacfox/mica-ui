import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  DataGrid,
  Dialog,
  GridColumn,
  MicaProvider,
  Panel,
  TextBox,
  defineTheme,
  useTheme,
} from '../index';

function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  return <Button onClick={() => setTheme('ink-black')}>Current: {theme.name}</Button>;
}

describe('MicaProvider', () => {
  it('switches themes and supports custom tokens', async () => {
    const user = userEvent.setup();
    const custom = defineTheme({ name: 'brand', tokens: { primaryColor: '#654321' } });
    const { container } = render(
      <MicaProvider theme={custom}>
        <ThemeSwitcher />
      </MicaProvider>,
    );
    const root = container.querySelector('.mica-provider') as HTMLElement;
    expect(root).toHaveAttribute('data-mica-theme', 'brand');
    expect(root.style.getPropertyValue('--mica-primary-color')).toBe('#654321');
    await user.click(screen.getByRole('button', { name: 'Current: brand' }));
    expect(root).toHaveAttribute('data-mica-theme', 'brand');
  });

  it('switches an uncontrolled theme', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MicaProvider>
        <ThemeSwitcher />
      </MicaProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Current: classic-blue' }));
    expect(container.querySelector('.mica-provider')).toHaveAttribute(
      'data-mica-theme',
      'ink-black',
    );
  });
});

describe('Button', () => {
  it('supports uncontrolled toggle state', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(
      <Button toggle onSelectedChange={onSelectedChange}>
        Favorite
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Favorite' });
    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(onSelectedChange).toHaveBeenCalledWith(true);
  });

  it('keeps controlled selection stable', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(
      <Button toggle selected={false} onSelectedChange={onSelectedChange}>
        Favorite
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Favorite' });
    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(onSelectedChange).toHaveBeenCalledWith(true);
  });
});

describe('Button links', () => {
  it('renders a real anchor with safe external-link defaults', () => {
    render(
      <Button href="https://example.com" target="_blank" variant="primary">
        Documentation
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Documentation' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveClass('mica-button--primary');
  });

  it('supports download and explicit rel', () => {
    render(
      <Button href="/manual.pdf" download target="_blank" rel="nofollow">
        Download
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Download' })).toHaveAttribute('download');
    expect(screen.getByRole('link', { name: 'Download' })).toHaveAttribute('rel', 'nofollow');
  });

  it('prevents navigation and callbacks for disabled links', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    window.location.hash = '';
    render(
      <Button href="#destination" disabled onClick={onClick}>
        Disabled link
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Disabled link' });
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();
    expect(window.location.hash).not.toBe('#destination');
  });
});

describe('Panel and TextBox', () => {
  it('collapses panel content', async () => {
    const user = userEvent.setup();
    render(
      <Panel title="Details" collapsible>
        Content
      </Panel>,
    );
    await user.click(screen.getByRole('button', { name: '折叠' }));
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '展开' }));
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('edits and clears text', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <MicaProvider>
        <TextBox aria-label="Name" clearable onChange={onChange} />
      </MicaProvider>,
    );
    const input = screen.getByRole('textbox', { name: 'Name' });
    await user.type(input, 'Mica');
    expect(input).toHaveValue('Mica');
    await user.click(screen.getByRole('button', { name: '清空' }));
    expect(input).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith('');
  });
});

interface Row {
  id: number;
  name: string;
  score: number;
}
const rows: Row[] = [
  { id: 1, name: 'Alpha', score: 20 },
  { id: 2, name: 'Beta', score: 10 },
];

describe('DataGrid', () => {
  it('sorts and selects rows', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <DataGrid
        rows={rows}
        rowKey="id"
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      >
        <GridColumn<Row> field="name" title="Name" />
        <GridColumn<Row> field="score" title="Score" sortable />
      </DataGrid>,
    );
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Alpha');
    await user.click(screen.getByRole('button', { name: 'Score' }));
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Beta');
    await user.click(screen.getByText('Beta'));
    expect(onSelectionChange).toHaveBeenCalledWith([2], [rows[1]]);
  });
});

describe('Dialog', () => {
  it('closes on Escape and restores focus', async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = useState(false);
      return (
        <MicaProvider>
          <Button onClick={() => setOpen(true)}>Open</Button>
          <Dialog open={open} onOpenChange={setOpen} title="Settings">
            Dialog body
          </Dialog>
        </MicaProvider>
      );
    }
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    await user.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
