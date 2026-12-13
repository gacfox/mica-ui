import { Children, isValidElement, useEffect, useMemo, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';

export interface SwiperProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  items?: ReactNode[];
  children?: ReactNode;
  activeIndex?: number;
  defaultActiveIndex?: number;
  onChange?: (index: number) => void;
  loop?: boolean;
  autoplay?: boolean;
  interval?: number;
  showArrows?: boolean;
  showDots?: boolean;
  pauseOnHover?: boolean;
  ariaLabel?: string;
}

export function Swiper({
  items,
  children,
  activeIndex,
  defaultActiveIndex = 0,
  onChange,
  loop = true,
  autoplay = false,
  interval = 4000,
  showArrows = true,
  showDots = true,
  pauseOnHover = true,
  ariaLabel = 'Carousel',
  className,
  ...props
}: SwiperProps) {
  const slides = useMemo(
    () =>
      items ?? Children.toArray(children).filter((child) => isValidElement(child) || child != null),
    [items, children],
  );
  const [current, setCurrent] = useControllableState({
    value: activeIndex,
    defaultValue: Math.min(Math.max(0, slides.length - 1), defaultActiveIndex),
    onChange,
  });
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  function goTo(index: number) {
    if (!count) return;
    const next = loop ? ((index % count) + count) % count : Math.min(count - 1, Math.max(0, index));
    setCurrent(next);
  }

  useEffect(() => {
    if (!autoplay || count <= 1 || paused) return;
    const timer = window.setInterval(() => goTo(current + 1), Math.max(500, interval));
    return () => window.clearInterval(timer);
  }, [autoplay, count, paused, interval, current, loop]);

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(current - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(current + 1);
    }
  }

  return (
    <div
      {...props}
      className={cx('mica-swiper', className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeys}
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => pauseOnHover && setPaused(false)}
      onFocus={() => pauseOnHover && setPaused(true)}
      onBlur={() => pauseOnHover && setPaused(false)}
    >
      <div className="mica-swiper__viewport">
        <div className="mica-swiper__track" style={{ transform: `translateX(-${current * 100}%)` }}>
          {slides.map((slide, index) => (
            <div
              key={index}
              className={cx('mica-swiper__slide', index === current && 'is-active')}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${count}`}
              aria-hidden={index !== current || undefined}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      {showArrows && count > 1 && (
        <>
          <button
            type="button"
            className="mica-swiper__arrow mica-swiper__arrow--prev"
            aria-label="Previous slide"
            onClick={() => goTo(current - 1)}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className="mica-swiper__arrow mica-swiper__arrow--next"
            aria-label="Next slide"
            onClick={() => goTo(current + 1)}
          >
            <ChevronRightIcon />
          </button>
        </>
      )}
      {showDots && count > 1 && (
        <div className="mica-swiper__dots" role="tablist" aria-label="Slides">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === current}
              aria-label={`Go to slide ${index + 1}`}
              className={cx('mica-swiper__dot', index === current && 'is-active')}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
