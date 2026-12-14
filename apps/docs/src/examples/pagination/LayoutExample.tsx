import { useState } from 'react';
import { Pagination } from '@gacfox/mica-ui';

export default function LayoutExample() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <Pagination
        total={256}
        page={page}
        pageSize={pageSize}
        pageSizeOptions={[5, 10, 20, 50]}
        onChange={(nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        }}
        layout={['first', 'prev', 'pages', 'next', 'last', 'sep', 'manual', 'refresh', 'total']}
        links={7}
        onRefresh={() => {}}
      />
      <Pagination
        total={256}
        page={page}
        pageSize={pageSize}
        onChange={(nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        }}
        layout={['list', 'prev', 'pages', 'next']}
        displayMsg={({ from, to, total }) => `${from}-${to} / ${total}`}
      />
    </div>
  );
}
