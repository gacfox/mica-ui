import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CollapseTransition, ConnectionLine, Rate, Swiper, Timeline } from '../index';

afterEach(() => {
  vi.useRealTimers();
});

describe('Rate', () => {
  it('selects and clears a rating', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rate onChange={onChange} />);
    await user.click(screen.getByRole('radio', { name: '3 stars' }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    await user.click(screen.getByRole('radio', { name: '3 stars' }));
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('supports half values and keyboard changes', () => {
    const onChange = vi.fn();
    render(<Rate allowHalf onChange={onChange} />);
    const third = screen.getByRole('radio', { name: '3 stars' });
    third.getBoundingClientRect = () =>
      ({
        left: 0,
        width: 22,
        top: 0,
        height: 24,
        right: 22,
        bottom: 24,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    fireEvent.click(third, { clientX: 4 });
    expect(onChange).toHaveBeenLastCalledWith(2.5);
    fireEvent.keyDown(third, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(3);
  });
});

describe('Timeline', () => {
  it('renders ordered items, custom content and pending state', () => {
    const { container } = render(
      <Timeline
        orientation="horizontal"
        reverse
        items={[
          { key: 1, title: 'Created', time: '09:00', content: 'Draft saved' },
          { key: 2, title: 'Approved', time: '10:00' },
        ]}
        pending="Waiting for publish"
      />,
    );
    expect(container.querySelector('.mica-timeline')).toHaveClass('mica-timeline--horizontal');
    const headings = screen.getAllByRole('listitem');
    expect(headings[0]).toHaveTextContent('Approved');
    expect(headings[1]).toHaveTextContent('Created');
    expect(screen.getByText('Draft saved')).toBeInTheDocument();
    expect(screen.getByText('Waiting for publish')).toBeInTheDocument();
  });
});

describe('animation and connection lines', () => {
  it('animates collapse state and calls onExited', () => {
    vi.useFakeTimers();
    const onExited = vi.fn();
    const { rerender } = render(
      <CollapseTransition open onExited={onExited}>
        <p>Hidden content</p>
      </CollapseTransition>,
    );
    const wrapper = document.querySelector('.mica-collapse-transition') as HTMLElement;
    expect(wrapper).toHaveAttribute('data-state', 'open');
    rerender(
      <CollapseTransition open={false} onExited={onExited}>
        <p>Hidden content</p>
      </CollapseTransition>,
    );
    expect(wrapper).toHaveAttribute('data-state', 'closed');
    expect(wrapper).toHaveStyle({ gridTemplateRows: '0fr' });
    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(onExited).toHaveBeenCalledTimes(1);
  });

  it('draws a connection path between explicit coordinates', async () => {
    const { container } = render(
      <div style={{ position: 'relative', width: 200, height: 100 }}>
        <ConnectionLine from={{ x: 10, y: 20 }} to={{ x: 120, y: 60 }} dashed animated />
      </div>,
    );
    const line = container.querySelector('.mica-connection-line');
    expect(line).toHaveClass('is-dashed', 'is-animated');
    await waitFor(() =>
      expect(container.querySelectorAll('path')[1]?.getAttribute('d')).toContain('120 60'),
    );
  });
});

describe('Swiper', () => {
  it('navigates with arrows, dots and wraps when looping', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <Swiper loop onChange={onChange}>
        <div>First slide</div>
        <div>Second slide</div>
      </Swiper>,
    );
    const slides = container.querySelectorAll('.mica-swiper__slide');
    expect(slides[0]).toHaveClass('is-active');
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(slides[1]).toHaveClass('is-active');
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(onChange).toHaveBeenLastCalledWith(0);
    await user.click(screen.getByRole('tab', { name: 'Go to slide 2' }));
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('autoplays and pauses on hover', () => {
    vi.useFakeTimers();
    const { container } = render(
      <Swiper autoplay interval={1000}>
        <div>One</div>
        <div>Two</div>
      </Swiper>,
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const slides = container.querySelectorAll('.mica-swiper__slide');
    expect(slides[1]).toHaveClass('is-active');
    fireEvent.mouseEnter(screen.getByRole('region', { name: 'Carousel' }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(slides[1]).toHaveClass('is-active');
  });
});
