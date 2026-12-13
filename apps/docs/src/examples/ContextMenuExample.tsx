import { ContextMenu, Menu, MenuItem, Panel, useContextMenu, useToast } from '@gacfox/mica-ui';

export default function ContextMenuExample() {
  const menu = useContextMenu();
  const toast = useToast();
  return (
    <>
      <Panel title="工作区" onContextMenu={menu.openAt}>
        在这里点击鼠标右键，菜单会出现在鼠标位置。
      </Panel>
      <ContextMenu open={menu.open} position={menu.position} onClose={menu.close}>
        <Menu
          onItemClick={(value) => {
            toast.info(`执行：${String(value)}`);
            menu.close();
          }}
        >
          <MenuItem value="edit">编辑</MenuItem>
          <MenuItem value="copy">复制</MenuItem>
          <MenuItem value="delete" disabled>
            删除（禁用）
          </MenuItem>
        </Menu>
      </ContextMenu>
    </>
  );
}
