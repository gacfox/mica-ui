import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Drawer, Window, WindowTaskbar, WindowTaskbarProvider } from '../index';

function capture(element: HTMLElement) {
  Object.assign(element, {
    setPointerCapture: vi.fn(),
    releasePointerCapture: vi.fn(),
    hasPointerCapture: () => true,
  });
}

describe('Window workbench enhancements', () => {
  it('renders inline windows without a portal mask and disables dragging', () => {
    const onPositionChange = vi.fn();
    const { container } = render(
      <Window defaultOpen inline title="Embedded" onPositionChange={onPositionChange}>
        Inline body
      </Window>,
    );
    const frame = screen.getByRole('dialog');
    expect(frame).toHaveClass('mica-window--inline');
    expect(frame).toHaveStyle({ position: 'relative' });
    expect(container.querySelector('.mica-dialog__mask')).toBeNull();
    const header = document.querySelector('.mica-window__header') as HTMLElement;
    capture(header);
    fireEvent.pointerDown(header, { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(header, { pointerId: 1, clientX: 30, clientY: 40 });
    expect(onPositionChange).not.toHaveBeenCalled();
  });

  it('constrains dragging to the configured container', () => {
    const onPositionChange = vi.fn();
    const container = document.createElement('div');
    container.getBoundingClientRect = () =>
      ({
        left: 100,
        top: 100,
        right: 500,
        bottom: 400,
        width: 400,
        height: 300,
        x: 100,
        y: 100,
        toJSON: () => ({}),
      }) as DOMRect;
    render(
      <Window
        defaultOpen
        title="Constrained"
        container={container}
        onPositionChange={onPositionChange}
      >
        Body
      </Window>,
    );
    const header = document.querySelector('.mica-window__header') as HTMLElement;
    capture(header);
    fireEvent.pointerDown(header, { button: 0, pointerId: 1, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(header, { pointerId: 1, clientX: -200, clientY: -200 });
    fireEvent.pointerUp(header, { pointerId: 1 });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 100, y: 100 });
  });

  it('restores minimized windows from the taskbar', async () => {
    const user = userEvent.setup();
    render(
      <WindowTaskbarProvider>
        <Window defaultOpen title="Inspector">
          Body
        </Window>
        <WindowTaskbar />
      </WindowTaskbarProvider>,
    );
    await user.click(screen.getByRole('button', { name: '最小化' }));
    const taskButton = await screen.findByRole('button', { name: 'Inspector' });
    await user.click(taskButton);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-window-state', 'normal');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Inspector' })).not.toBeInTheDocument(),
    );
  });

  it('renders Drawer from WindowBase on the configured edge', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Drawer
        defaultOpen
        placement="right"
        width={320}
        title="Settings"
        onOpenChange={onOpenChange}
      >
        Drawer body
      </Drawer>,
    );
    const frame = screen.getByRole('dialog');
    expect(frame).toHaveClass('mica-drawer--right');
    expect(frame).toHaveStyle({ position: 'fixed', right: '0px', width: '320px' });
    expect(screen.getByText('Drawer body')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '关闭' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('centers a normal window inside the viewport', async () => {
    const onPositionChange = vi.fn();
    render(
      <Window defaultOpen centered title="Centered" onPositionChange={onPositionChange}>
        Body
      </Window>,
    );
    await waitFor(() =>
      expect(onPositionChange).toHaveBeenCalledWith({
        x: (window.innerWidth - 520) / 2,
        y: (window.innerHeight - 360) / 2,
      }),
    );
  });
});
