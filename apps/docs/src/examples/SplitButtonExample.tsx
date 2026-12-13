import { Menu, MenuItem, SplitButton } from '@gacfox/mica-ui';

export default function SplitButtonExample() {
  return (
    <SplitButton
      variant="primary"
      menu={
        <Menu>
          <MenuItem value="draft">存为草稿</MenuItem>
        </Menu>
      }
    >
      保存
    </SplitButton>
  );
}
