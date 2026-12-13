import { Menu, MenuButton, MenuItem } from '@gacfox/mica-ui';

export default function MenuButtonExample() {
  return (
    <MenuButton
      menu={
        <Menu>
          <MenuItem value="edit">编辑</MenuItem>
          <MenuItem value="copy">复制</MenuItem>
        </Menu>
      }
    >
      操作
    </MenuButton>
  );
}
