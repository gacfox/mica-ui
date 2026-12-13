import { Menu, MenuItem, MenuSeparator, SubMenu } from '@gacfox/mica-ui';

export default function MenuExample() {
  return (
    <Menu>
      <MenuItem value="new">新建</MenuItem>
      <MenuItem value="open">打开</MenuItem>
      <MenuSeparator />
      <SubMenu title="更多">
        <MenuItem value="about">关于</MenuItem>
      </SubMenu>
    </Menu>
  );
}
