import { useState } from 'react';
import {
  Button,
  CheckBox,
  ComboBox,
  DataGrid,
  Dialog,
  Form,
  FormField,
  GridColumn,
  Panel,
  PasswordBox,
  SwitchButton,
  TextBox,
  useToast,
} from '@gacfox/mica-ui';
import { PageHeader } from '../docs-ui';

interface Project {
  id: number;
  name: string;
  owner: string;
  status: string;
  updated: string;
}
const projects: Project[] = [
  { id: 1, name: 'Design System', owner: 'Ada', status: '进行中', updated: '2026-12-12' },
  { id: 2, name: 'Documentation', owner: 'Grace', status: '已完成', updated: '2026-12-10' },
  { id: 3, name: 'Data Console', owner: 'Alan', status: '进行中', updated: '2026-12-09' },
  { id: 4, name: 'Theme Studio', owner: 'Margaret', status: '已完成', updated: '2026-12-08' },
  { id: 5, name: 'Permission Center', owner: 'Linus', status: '已暂停', updated: '2026-12-06' },
];

export default function ExamplesPage() {
  const toast = useToast();
  const [loginOpen, setLoginOpen] = useState(false);
  const [page, setPage] = useState(1);
  return (
    <article className="doc-page examples-page">
      <PageHeader
        eyebrow="EXAMPLES"
        title="通用页面示例"
        description="使用 Mica UI 组合真实页面，不与任何特定业务绑定。"
      />
      <div className="example-grid">
        <Panel
          title="偏好设置"
          footer={
            <>
              <Button onClick={() => toast.info('已恢复默认设置')}>重置</Button>
              <Button variant="primary" onClick={() => toast.success('设置已保存')}>
                保存设置
              </Button>
            </>
          }
        >
          <Form
            initialValues={{
              name: 'Ada',
              language: 'zh-CN',
              density: 'middle',
              autosave: true,
              notification: false,
            }}
            onFinish={() => {
              toast.success('设置已保存');
            }}
          >
            <FormField name="name" label="显示名称" required>
              <TextBox />
            </FormField>
            <FormField name="language" label="语言">
              <ComboBox
                filterable={false}
                options={[
                  { value: 'zh-CN', label: '简体中文' },
                  { value: 'en-US', label: 'English' },
                ]}
              />
            </FormField>
            <FormField name="density" label="密度">
              <ComboBox
                filterable={false}
                options={[
                  { value: 'small', label: '紧凑' },
                  { value: 'middle', label: '默认' },
                  { value: 'large', label: '宽松' },
                ]}
              />
            </FormField>
            <FormField name="autosave" label="自动保存">
              <SwitchButton />
            </FormField>
            <FormField name="notification" label="消息通知">
              <CheckBox>接收产品更新</CheckBox>
            </FormField>
            <Button type="submit" variant="primary">
              应用设置
            </Button>
          </Form>
        </Panel>
        <Panel
          title="账户安全"
          footer={<Button onClick={() => setLoginOpen(true)}>打开登录示例</Button>}
        >
          <Form
            initialValues={{ password: '', confirmation: '' }}
            onFinish={() => {
              toast.success('密码已更新');
            }}
          >
            <FormField
              name="password"
              label="新密码"
              rules={[{ required: true }, { min: 8, message: '至少 8 个字符' }]}
            >
              <PasswordBox />
            </FormField>
            <FormField
              name="confirmation"
              label="确认密码"
              rules={[{ required: true }, { equals: 'password', message: '两次输入的密码不一致' }]}
            >
              <PasswordBox />
            </FormField>
            <Button type="submit">更新密码</Button>
          </Form>
        </Panel>
      </div>
      <Panel
        title="项目列表"
        tools={
          <Button size="small" onClick={() => toast.success('已创建项目草稿')}>
            新建项目
          </Button>
        }
      >
        <DataGrid<Project>
          rows={projects}
          rowKey="id"
          rowNumbers
          selectionMode="multiple"
          filterable
          columnSettings
          onFiltersChange={() => setPage(1)}
          pagination={{
            page,
            pageSize: 2,
            total: projects.length,
            pageSizeOptions: [2, 4],
            onChange: (next) => setPage(next),
          }}
        >
          <GridColumn<Project> field="name" title="项目名称" sortable />
          <GridColumn<Project> field="owner" title="负责人" />
          <GridColumn<Project> field="status" title="状态" />
          <GridColumn<Project> field="updated" title="更新时间" sortable />
        </DataGrid>
      </Panel>
      <Dialog open={loginOpen} onOpenChange={setLoginOpen} title="登录 Mica UI" width={420}>
        <Form
          initialValues={{ account: '', password: '', remember: true }}
          onFinish={() => {
            setLoginOpen(false);
            toast.success('登录示例提交成功');
          }}
        >
          <FormField name="account" label="账户" required>
            <TextBox autoFocus />
          </FormField>
          <FormField name="password" label="密码" required>
            <PasswordBox />
          </FormField>
          <FormField name="remember" label="登录状态">
            <CheckBox>记住我</CheckBox>
          </FormField>
          <Button type="submit" variant="primary" block>
            登录
          </Button>
        </Form>
      </Dialog>
    </article>
  );
}
