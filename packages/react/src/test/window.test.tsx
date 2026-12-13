import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Window } from '../index';

function capture(element: HTMLElement) {
  Object.assign(element, {
    setPointerCapture: vi.fn(),
    releasePointerCapture: vi.fn(),
    hasPointerCapture: () => true,
  });
}

describe('Window', () => {
  it('maximizes and restores the original rectangle', async () => {
    const user = userEvent.setup();
    render(
      <Window defaultOpen title="Inspector">
        Body
      </Window>,
    );
    const frame = screen.getByRole('dialog');
    await user.click(screen.getByRole('button', { name: '最大化' }));
    expect(frame).toHaveAttribute('data-window-state', 'maximized');
    expect(frame.style.width).toBe('100vw');
    await user.click(screen.getByRole('button', { name: '还原' }));
    expect(frame).toHaveAttribute('data-window-state', 'normal');
    expect(frame.style.left).toBe('96px');
    expect(frame.style.top).toBe('80px');
    expect(frame.style.width).toBe('520px');
    expect(frame.style.height).toBe('360px');
  });

  it('minimizes to a title bar and restores by clicking the title', async () => {
    const user = userEvent.setup();
    render(
      <Window defaultOpen title="Inspector">
        Window body
      </Window>,
    );
    await user.click(screen.getByRole('button', { name: '最小化' }));
    expect(screen.getByRole('dialog')).toHaveAttribute('data-window-state', 'minimized');
    expect(screen.getByText('Window body')).toHaveAttribute('hidden');
    await user.click(screen.getByText('Inspector'));
    expect(screen.getByRole('dialog')).toHaveAttribute('data-window-state', 'normal');
    expect(screen.getByText('Window body')).not.toHaveAttribute('hidden');
  });

  it('drags by the title bar and reports position', () => {
    const onPositionChange = vi.fn();
    render(
      <Window defaultOpen title="Inspector" onPositionChange={onPositionChange}>
        Body
      </Window>,
    );
    const header = document.querySelector('.mica-window__header') as HTMLElement;
    capture(header);
    fireEvent.pointerDown(header, { button: 0, pointerId: 1, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(header, { pointerId: 1, clientX: 150, clientY: 130 });
    fireEvent.pointerUp(header, { pointerId: 1 });
    expect(onPositionChange).toHaveBeenLastCalledWith({ x: 146, y: 110 });
  });

  it('resizes from the southeast handle and reports size', () => {
    const onResize = vi.fn();
    render(
      <Window defaultOpen title="Inspector" onResize={onResize}>
        Body
      </Window>,
    );
    const handle = screen.getByRole('button', { name: 'Resize se' });
    capture(handle);
    fireEvent.pointerDown(handle, { button: 0, pointerId: 2, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(handle, { pointerId: 2, clientX: 140, clientY: 120 });
    fireEvent.pointerUp(handle, { pointerId: 2 });
    expect(onResize).toHaveBeenLastCalledWith({ width: 560, height: 380 });
  });

  it('closes through the header action', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Window defaultOpen title="Inspector" onOpenChange={onOpenChange}>
        Body
      </Window>,
    );
    await user.click(screen.getByRole('button', { name: '关闭' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
