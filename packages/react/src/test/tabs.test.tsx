import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, TabPanel, Tabs, TextBox } from '../index';

function Example({ keepAlive }: { keepAlive?: boolean }) {
  const [active, setActive] = useState('a');
  return (
    <Tabs activeKey={active} onChange={setActive} keepAlive={keepAlive}>
      <TabPanel tabKey="a" title="A">
        <TextBox aria-label="Editor" defaultValue="draft" />
      </TabPanel>
      <TabPanel tabKey="b" title="B">
        Second panel
      </TabPanel>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('preserves hidden panel state with keepAlive', async () => {
    const user = userEvent.setup();
    render(<Example keepAlive />);
    await user.clear(screen.getByRole('textbox', { name: 'Editor' }));
    await user.type(screen.getByRole('textbox', { name: 'Editor' }), 'preserved');
    await user.click(screen.getByRole('tab', { name: 'B' }));
    expect(screen.getByRole('textbox', { name: 'Editor', hidden: true })).toHaveValue('preserved');
    expect(
      screen.getByRole('textbox', { name: 'Editor', hidden: true }).closest('[role="tabpanel"]'),
    ).toHaveAttribute('hidden');
    await user.click(screen.getByRole('tab', { name: 'A' }));
    expect(screen.getByRole('textbox', { name: 'Editor' })).toHaveValue('preserved');
  });

  it('renders tools, scroll buttons and vertical tab position', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Tabs
        defaultActiveKey="a"
        tabPosition="left"
        scrollable
        tools={<Button size="small">Refresh</Button>}
      >
        <TabPanel tabKey="a" title="Alpha">
          Alpha content
        </TabPanel>
        <TabPanel tabKey="b" title="Beta">
          Beta content
        </TabPanel>
      </Tabs>,
    );
    expect(container.querySelector('.mica-tabs')).toHaveClass('mica-tabs--left');
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument();
    const scroller = container.querySelector('.mica-tabs__scroller') as HTMLElement & {
      scrollBy: ReturnType<typeof vi.fn>;
    };
    scroller.scrollBy = vi.fn() as unknown as typeof scroller.scrollBy;
    await user.click(screen.getByRole('button', { name: 'Scroll tabs down' }));
    expect(scroller.scrollBy).toHaveBeenCalledWith({ top: 160, behavior: 'smooth' });
  });

  it('supports vertical keyboard navigation', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultActiveKey="a" tabPosition="left">
        <TabPanel tabKey="a" title="Alpha">
          Alpha content
        </TabPanel>
        <TabPanel tabKey="b" title="Beta">
          Beta content
        </TabPanel>
      </Tabs>,
    );
    const alpha = screen.getByRole('tab', { name: 'Alpha' });
    alpha.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
  });

  it('intercepts tab close before calling onClose', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onBeforeClose = vi.fn().mockResolvedValue(false);
    const { rerender } = render(
      <Tabs defaultActiveKey="a" closable onClose={onClose} onBeforeClose={onBeforeClose}>
        <TabPanel tabKey="a" title="Alpha">
          Alpha content
        </TabPanel>
      </Tabs>,
    );
    await user.click(screen.getByRole('button', { name: /Alpha$/ }));
    expect(onBeforeClose).toHaveBeenCalledWith('a');
    expect(onClose).not.toHaveBeenCalled();
    onBeforeClose.mockResolvedValue(true);
    rerender(
      <Tabs defaultActiveKey="a" closable onClose={onClose} onBeforeClose={onBeforeClose}>
        <TabPanel tabKey="a" title="Alpha">
          Alpha content
        </TabPanel>
      </Tabs>,
    );
    await user.click(screen.getByRole('button', { name: /Alpha$/ }));
    expect(onClose).toHaveBeenCalledWith('a');
  });

  it('emits tab context menu events', () => {
    const onTabContextMenu = vi.fn();
    render(
      <Tabs defaultActiveKey="a" onTabContextMenu={onTabContextMenu}>
        <TabPanel tabKey="a" title="Alpha">
          Alpha content
        </TabPanel>
      </Tabs>,
    );
    fireEvent.contextMenu(screen.getByRole('tab', { name: 'Alpha' }));
    expect(onTabContextMenu).toHaveBeenCalledWith(expect.anything(), 'a');
  });

  it('unmounts inactive panels by default', async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    expect(container.querySelector('[aria-label="Editor"]')).not.toBeNull();
    await user.click(screen.getByRole('tab', { name: 'B' }));
    expect(container.querySelector('[aria-label="Editor"]')).toBeNull();
  });
});
