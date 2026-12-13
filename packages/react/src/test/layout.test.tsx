import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Layout, LayoutPanel } from '../index';

function mockPanelSize(width = 240, height = 400) {
  const panel = document.querySelector<HTMLElement>('.mica-layout__panel--west');
  if (!panel) throw new Error('west panel not found');
  panel.getBoundingClientRect = () =>
    ({
      width,
      height,
      top: 0,
      left: 0,
      right: width,
      bottom: height,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
  return panel;
}

function mockCapture(element: HTMLElement) {
  Object.assign(element, {
    setPointerCapture: vi.fn(),
    releasePointerCapture: vi.fn(),
    hasPointerCapture: () => true,
  });
}

describe('Layout workbench behavior', () => {
  it('resizes west and east regions with pointer drags', () => {
    const onPanelResize = vi.fn();
    render(
      <Layout onPanelResize={onPanelResize}>
        <LayoutPanel region="west" title="Navigation" minSize={120} maxSize={360}>
          Navigation
        </LayoutPanel>
        <LayoutPanel region="center" title="Workspace">
          Workspace
        </LayoutPanel>
        <LayoutPanel region="east" title="Inspector">
          Inspector
        </LayoutPanel>
      </Layout>,
    );
    mockPanelSize();
    const splitter = screen.getByRole('separator', { name: 'Resize west panel' });
    mockCapture(splitter);
    fireEvent.pointerDown(splitter, { button: 0, pointerId: 1, clientX: 100 });
    fireEvent.pointerMove(splitter, { pointerId: 1, clientX: 420 });
    fireEvent.pointerUp(splitter, { pointerId: 1 });
    expect(onPanelResize).toHaveBeenLastCalledWith('west', 360);
    expect((splitter as HTMLElement).style.left).toBe('360px');
  });

  it('collapses and expands a panel from the splitter', async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    render(
      <Layout>
        <LayoutPanel
          region="west"
          title="Navigation"
          collapsible
          collapsedSize={32}
          onCollapsedChange={onCollapsedChange}
        >
          Navigation
        </LayoutPanel>
        <LayoutPanel region="center" title="Workspace">
          Workspace
        </LayoutPanel>
      </Layout>,
    );
    await user.click(screen.getByRole('button', { name: 'Collapse west panel' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('separator', { name: 'Resize west panel' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
    expect(screen.getByRole('button', { name: 'Expand west panel' })).toBeInTheDocument();
    expect(document.querySelector('.mica-layout__panel--west')).toHaveAttribute(
      'data-collapsed',
      'true',
    );
    expect(
      (screen.getByRole('separator', { name: 'Resize west panel' }) as HTMLElement).style.left,
    ).toBe('32px');
    await user.click(screen.getByRole('button', { name: 'Expand west panel' }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
  });

  it('supports keyboard resizing and Enter collapse', () => {
    const onPanelResize = vi.fn();
    const onCollapsedChange = vi.fn();
    render(
      <Layout onPanelResize={onPanelResize}>
        <LayoutPanel
          region="west"
          title="Navigation"
          collapsible
          onCollapsedChange={onCollapsedChange}
        >
          Navigation
        </LayoutPanel>
        <LayoutPanel region="center" title="Workspace">
          Workspace
        </LayoutPanel>
      </Layout>,
    );
    mockPanelSize();
    const splitter = screen.getByRole('separator', { name: 'Resize west panel' });
    fireEvent.keyDown(splitter, { key: 'ArrowRight' });
    expect(onPanelResize).toHaveBeenCalledWith('west', 250);
    fireEvent.keyDown(splitter, { key: 'Enter' });
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it('keeps splitters inside the center workspace boundaries', () => {
    render(
      <Layout>
        <LayoutPanel region="north" title="Header" size={52}>
          Header
        </LayoutPanel>
        <LayoutPanel region="west" title="Navigation" size={200}>
          Navigation
        </LayoutPanel>
        <LayoutPanel region="center" title="Workspace">
          Workspace
        </LayoutPanel>
        <LayoutPanel region="east" title="Inspector" size={150}>
          Inspector
        </LayoutPanel>
        <LayoutPanel region="south" title="Status" size={28}>
          Status
        </LayoutPanel>
      </Layout>,
    );
    const westSplitter = screen.getByRole('separator', { name: 'Resize west panel' });
    expect(westSplitter.style.top).toBe('52px');
    expect(westSplitter.style.bottom).toBe('28px');
    const eastSplitter = screen.getByRole('separator', { name: 'Resize east panel' });
    expect(eastSplitter.style.top).toBe('52px');
    expect(eastSplitter.style.bottom).toBe('28px');
    const northSplitter = screen.getByRole('separator', { name: 'Resize north panel' });
    expect(northSplitter.style.left).toBe('200px');
    expect(northSplitter.style.right).toBe('150px');
    const southSplitter = screen.getByRole('separator', { name: 'Resize south panel' });
    expect(southSplitter.style.left).toBe('200px');
    expect(southSplitter.style.right).toBe('150px');
  });

  it('honors controlled collapsed panels', () => {
    render(
      <Layout>
        <LayoutPanel region="west" title="Navigation" collapsed collapsible collapsedSize={28}>
          Navigation
        </LayoutPanel>
        <LayoutPanel region="center" title="Workspace">
          Workspace
        </LayoutPanel>
      </Layout>,
    );
    expect(screen.getByRole('button', { name: 'Expand west panel' })).toBeInTheDocument();
    expect(document.querySelector('.mica-layout__panel--west')).toHaveClass('is-collapsed');
    expect(screen.getAllByText('Navigation').length).toBeGreaterThan(0);
  });
});
