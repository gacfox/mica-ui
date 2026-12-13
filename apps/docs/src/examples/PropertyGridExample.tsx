import { PropertyGrid, type PropertyGridRow } from '@gacfox/mica-ui';

const rows: PropertyGridRow[] = [
  {
    name: '主题',
    value: 'classic-blue',
    group: '外观',
    editor: {
      type: 'combo',
      options: [
        { value: 'classic-blue', label: '经典蓝' },
        { value: 'slate-gray', label: '石板灰' },
        { value: 'ink-black', label: '墨黑' },
      ],
    },
  },
  { name: '显示行号', value: true, group: '表格', editor: { type: 'checkbox' } },
  { name: '默认页大小', value: 20, group: '表格', editor: { type: 'number' } },
  { name: '备注', value: '保留复古外观', group: '其他' },
];

export default function PropertyGridExample() {
  return <PropertyGrid rows={rows} />;
}
