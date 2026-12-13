import { Pagination } from '@gacfox/mica-ui';

export default function PaginationExample() {
  return (
    <Pagination
      total={128}
      defaultPage={2}
      layout={['first', 'prev', 'pages', 'next', 'last', 'manual', 'refresh', 'total']}
    />
  );
}
