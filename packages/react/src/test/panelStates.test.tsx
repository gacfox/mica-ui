import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Panel } from '../index';

describe('Panel loading and error states', () => {
  it('shows a loading overlay while keeping panel content mounted', () => {
    render(
      <Panel title="Orders" loading loadingText="Loading orders">
        Order content
      </Panel>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Loading orders');
    expect(screen.getByText('Order content')).toBeInTheDocument();
    expect(document.querySelector('.mica-panel__body')).toHaveAttribute('aria-busy', 'true');
  });

  it('renders an error state with retry', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <Panel title="Orders" error="Network unavailable" onRetry={onRetry} retryText="Try again">
        Order content
      </Panel>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Network unavailable');
    expect(screen.queryByText('Order content')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
