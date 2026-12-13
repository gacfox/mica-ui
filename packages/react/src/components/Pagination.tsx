import { useEffect, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, RefreshIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { useMica } from '../theme/MicaProvider';
import { TextBox } from './TextBox';

export type PaginationLayoutItem =
  'list' | 'first' | 'prev' | 'pages' | 'next' | 'last' | 'manual' | 'refresh' | 'total' | 'sep';

export interface PaginationDisplayInfo {
  from: number;
  to: number;
  total: number;
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  total: number;
  page?: number;
  defaultPage?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  onChange?: (page: number, pageSize: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  showTotal?: boolean;
  disabled?: boolean;
  loading?: boolean;
  layout?: PaginationLayoutItem[];
  links?: number;
  buttons?: ReactNode;
  onRefresh?: () => void;
  displayMsg?: (info: PaginationDisplayInfo) => ReactNode;
  beforePageText?: string;
  afterPageText?: string;
}

export function Pagination({
  total,
  page,
  defaultPage = 1,
  pageSize,
  defaultPageSize = 20,
  pageSizeOptions = [10, 20, 50, 100],
  onChange,
  onPageSizeChange,
  showTotal = true,
  disabled = false,
  loading = false,
  layout = ['list', 'prev', 'pages', 'next', 'total'],
  links = 5,
  buttons,
  onRefresh,
  displayMsg,
  beforePageText = '跳至',
  afterPageText = '页',
  className,
  ...props
}: PaginationProps) {
  const { locale } = useMica();
  const [currentSize, setCurrentSize] = useControllableState({
    value: pageSize,
    defaultValue: defaultPageSize,
  });
  const pageCount = Math.max(1, Math.ceil(total / currentSize));
  const [currentPage, setCurrentPage] = useControllableState({
    value: page === undefined ? undefined : Math.min(page, pageCount),
    defaultValue: Math.min(defaultPage, pageCount),
  });
  const [manualPage, setManualPage] = useState(String(currentPage));
  useEffect(() => setManualPage(String(currentPage)), [currentPage]);

  function update(nextPage: number, nextSize = currentSize) {
    const normalizedPage = Math.min(
      Math.max(1, nextPage),
      Math.max(1, Math.ceil(total / nextSize)),
    );
    if (nextSize !== currentSize) {
      setCurrentSize(nextSize);
      onPageSizeChange?.(nextSize);
    }
    setCurrentPage(normalizedPage);
    onChange?.(normalizedPage, nextSize);
  }

  const visiblePages = Array.from({ length: Math.min(links, pageCount) }, (_, index) => {
    const start = Math.max(1, Math.min(currentPage - Math.floor(links / 2), pageCount - links + 1));
    return start + index;
  });
  const info = {
    from: total === 0 ? 0 : (currentPage - 1) * currentSize + 1,
    to: Math.min(total, currentPage * currentSize),
    total,
  };

  function renderItem(item: PaginationLayoutItem, index: number) {
    switch (item) {
      case 'list':
        return (
          <select
            key={item}
            className="mica-pagination__size"
            value={currentSize}
            disabled={disabled || loading}
            aria-label={locale.pagination.itemsPerPage}
            onChange={(event) => update(1, Number(event.target.value))}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        );
      case 'first':
        return (
          <button
            key={item}
            type="button"
            className="mica-icon-button"
            disabled={disabled || loading || currentPage <= 1}
            aria-label="First page"
            onClick={() => update(1)}
          >
            «
          </button>
        );
      case 'prev':
        return (
          <button
            key={item}
            type="button"
            className="mica-icon-button"
            disabled={disabled || loading || currentPage <= 1}
            aria-label="Previous page"
            onClick={() => update(currentPage - 1)}
          >
            <ChevronLeftIcon />
          </button>
        );
      case 'pages':
        return (
          <span key={item} className="mica-pagination__pages">
            {visiblePages.map((pageNumber) => (
              <button
                type="button"
                key={pageNumber}
                className={cx('mica-pagination__page', pageNumber === currentPage && 'is-selected')}
                aria-current={pageNumber === currentPage ? 'page' : undefined}
                disabled={disabled || loading}
                onClick={() => update(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}
          </span>
        );
      case 'next':
        return (
          <button
            key={item}
            type="button"
            className="mica-icon-button"
            disabled={disabled || loading || currentPage >= pageCount}
            aria-label="Next page"
            onClick={() => update(currentPage + 1)}
          >
            <ChevronRightIcon />
          </button>
        );
      case 'last':
        return (
          <button
            key={item}
            type="button"
            className="mica-icon-button"
            disabled={disabled || loading || currentPage >= pageCount}
            aria-label="Last page"
            onClick={() => update(pageCount)}
          >
            »
          </button>
        );
      case 'manual':
        return (
          <span key={item} className="mica-pagination__manual">
            <span>{beforePageText}</span>
            <TextBox
              bindToForm={false}
              size="small"
              value={manualPage}
              disabled={disabled || loading}
              aria-label="Page number"
              onChange={setManualPage}
              onBlur={() => update(Number(manualPage) || 1)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') update(Number(manualPage) || 1);
              }}
            />
            <span>{afterPageText}</span>
          </span>
        );
      case 'refresh':
        return (
          <button
            key={item}
            type="button"
            className="mica-icon-button"
            disabled={disabled || loading}
            aria-label="Refresh"
            onClick={() => (onRefresh ? onRefresh() : update(currentPage))}
          >
            <RefreshIcon />
          </button>
        );
      case 'total':
        return showTotal ? (
          <span key={item} className="mica-pagination__total">
            {displayMsg ? displayMsg(info) : locale.pagination.total(total)}
          </span>
        ) : null;
      case 'sep':
        return (
          <span key={`sep-${index}`} className="mica-pagination__separator" aria-hidden="true">
            |
          </span>
        );
    }
  }

  return (
    <div
      {...props}
      className={cx('mica-pagination', className)}
      aria-label="Pagination"
      aria-busy={loading}
    >
      {layout.map(renderItem)}
      {buttons}
    </div>
  );
}
