import { SideMenu } from '@gacfox/mica-ui';

const navigation = [
  {
    key: 'guide',
    label: '指南',
    children: [
      { key: 'start', label: '快速开始' },
      { key: 'theme', label: '主题' },
    ],
  },
  {
    key: 'components',
    label: '组件',
    children: [
      { key: 'tree', label: 'Tree' },
      { key: 'data-grid', label: 'DataGrid' },
    ],
  },
  { key: 'components-list', label: '组件列表' },
];

export default function SideMenuExample() {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <SideMenu data={navigation} collapsed defaultSelectedKey="start" />
      <SideMenu data={navigation} defaultExpandedKeys={['guide']} defaultSelectedKey="start" />
    </div>
  );
}
