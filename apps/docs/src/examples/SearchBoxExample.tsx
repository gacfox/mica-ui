import { SearchBox, useToast } from '@gacfox/mica-ui';

export default function SearchBoxExample() {
  const toast = useToast();
  return (
    <SearchBox
      categories={[
        { value: 'title', label: '标题' },
        { value: 'author', label: '作者' },
      ]}
      onSearch={(value, category) =>
        toast.info(`按${category === 'author' ? '作者' : '标题'}搜索：${value || '全部'}`)
      }
      placeholder="输入关键字"
    />
  );
}
