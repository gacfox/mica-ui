import { Menu, MenuItem, MenuSeparator, SubMenu, useToast } from '@gacfox/mica-ui';
import { EditIcon, SaveIcon, SettingsIcon, TrashIcon } from '@gacfox/mica-ui';

export default function ItemsExample() {
  const toast = useToast();
  return (
    <div className="demo-inline">
      <Menu onItemClick={(key) => toast.info(`点击：${String(key)}`)}>
        <MenuItem value="new" icon={<SaveIcon />}>
          新建文件
        </MenuItem>
        <MenuItem value="edit" icon={<EditIcon />} shortcut="Ctrl+E">
          编辑
        </MenuItem>
        <MenuItem value="settings" icon={<SettingsIcon />} disabled>
          设置（禁用）
        </MenuItem>
        <MenuSeparator />
        <SubMenu title="导出" icon={<SaveIcon />} openDelay={100} closeDelay={100}>
          <MenuItem value="export-pdf">导出为 PDF</MenuItem>
          <MenuItem value="export-excel" shortcut="Ctrl+Shift+X">
            导出为 Excel
          </MenuItem>
        </SubMenu>
        <MenuSeparator />
        <MenuItem value="delete" icon={<TrashIcon />} disabled>
          删除
        </MenuItem>
      </Menu>
    </div>
  );
}
