import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button, MicaProvider, SearchBox } from '../index';
import { MicaIcon, SearchIcon } from '../icons';

function CustomSearchIcon() {
  return <svg data-testid="custom-search-icon" aria-hidden="true" />;
}

function CustomCloseIcon() {
  return <svg data-testid="custom-close-icon" aria-hidden="true" />;
}

describe('icon system', () => {
  it('renders decorative icons hidden by default', () => {
    const { container } = render(<SearchIcon />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('svg')).toHaveAttribute('width', '16');
  });

  it('supports accessible titles and custom sizes', () => {
    render(<SearchIcon title="Search documentation" size={20} />);
    const icon = screen.getByRole('img', { name: 'Search documentation' });
    expect(icon).toHaveAttribute('width', '20');
    expect(icon.querySelector('title')).toHaveTextContent('Search documentation');
  });

  it('uses provider overrides for internal component icons', () => {
    render(
      <MicaProvider icons={{ search: CustomSearchIcon }}>
        <SearchBox />
      </MicaProvider>,
    );
    expect(screen.getByTestId('custom-search-icon')).toBeInTheDocument();
  });

  it('inherits and merges nested provider overrides', () => {
    render(
      <MicaProvider icons={{ search: CustomSearchIcon }}>
        <MicaProvider icons={{ close: CustomCloseIcon }}>
          <SearchBox clearable defaultValue="Mica" />
        </MicaProvider>
      </MicaProvider>,
    );
    expect(screen.getByTestId('custom-search-icon')).toBeInTheDocument();
    expect(screen.getByTestId('custom-close-icon')).toBeInTheDocument();
  });

  it('accepts arbitrary local ReactNode icons', () => {
    render(<Button icon={<svg data-testid="local-icon" />}>Search</Button>);
    expect(screen.getByTestId('local-icon')).toBeInTheDocument();
  });

  it('renders named icons through the dynamic adapter', () => {
    render(
      <MicaProvider icons={{ search: CustomSearchIcon }}>
        <MicaIcon name="search" />
      </MicaProvider>,
    );
    expect(screen.getByTestId('custom-search-icon')).toBeInTheDocument();
  });
});
