import { DataGrid, GridColumn, GridColumnGroup } from '@gacfox/mica-ui';

interface Employee {
  id: number;
  name: string;
  department: string;
  position: string;
  salary: number;
  status: string;
}
const rows: Employee[] = [
  {
    id: 1,
    name: '张明',
    department: '研发部',
    position: '前端工程师',
    salary: 18000,
    status: '在职',
  },
  {
    id: 2,
    name: '李华',
    department: '研发部',
    position: '后端工程师',
    salary: 20000,
    status: '在职',
  },
  {
    id: 3,
    name: '王芳',
    department: '产品部',
    position: '产品经理',
    salary: 22000,
    status: '在职',
  },
  {
    id: 4,
    name: '赵雷',
    department: '设计部',
    position: 'UI 设计师',
    salary: 16000,
    status: '试用期',
  },
  {
    id: 5,
    name: '孙丽',
    department: '市场部',
    position: '市场专员',
    salary: 14000,
    status: '在职',
  },
  { id: 6, name: '周杰', department: '研发部', position: '架构师', salary: 35000, status: '在职' },
  { id: 7, name: '吴娜', department: '产品部', position: '助理', salary: 10000, status: '已离职' },
];

export default function AdvancedExample() {
  return (
    <DataGrid<Employee>
      rows={rows}
      rowKey="id"
      groupField="department"
      columnSettings
      fitColumns
      virtualScroll
      rowNumbers
      selectionMode="multiple"
    >
      <GridColumnGroup title="基本信息">
        <GridColumn<Employee> field="name" title="姓名" fixed="left" />
        <GridColumn<Employee> field="position" title="职位" />
        <GridColumn<Employee> field="status" title="状态" width={80} align="center" />
      </GridColumnGroup>
      <GridColumn<Employee> field="department" title="所属部门" sortable />
      <GridColumn<Employee>
        field="salary"
        title="薪资"
        sortable
        render={(value) => `¥${Number(value).toLocaleString()}`}
      />
    </DataGrid>
  );
}
