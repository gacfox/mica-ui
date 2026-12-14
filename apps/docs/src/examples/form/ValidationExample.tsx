import { useState } from 'react';
import {
  Button,
  Form,
  FormField,
  PasswordBox,
  TextBox,
  useToast,
} from '@gacfox/mica-ui';

export default function ValidationExample() {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  return (
    <Form
      initialValues={{ username: '', email: '', password: '', confirmation: '' }}
      validateOnChange
      validateOnBlur
      scrollToError
      onSubmittingChange={setSubmitting}
      onFinish={(values) => {
        toast.success(`校验通过：${values.username}`);
      }}
      onFinishFailed={(errors) => {
        toast.danger(`有 ${Object.keys(errors).length} 个字段未通过`);
      }}
    >
      <FormField
        name="username"
        label="用户名"
        required
        help="3-12 个字符，仅限字母和数字"
        rules={[
          { length: [3, 12], message: '长度需在 3 到 12 之间' },
          { pattern: /^[a-zA-Z0-9]+$/, message: '只能包含字母和数字' },
          {
            validator: async (value) => {
              await new Promise((resolve) => setTimeout(resolve, 300));
              return value === 'admin' ? '该用户名已被占用' : undefined;
            },
          },
        ]}
      >
        <TextBox placeholder="请输入用户名" clearable />
      </FormField>
      <FormField
        name="email"
        label="邮箱"
        required
        rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}
      >
        <TextBox placeholder="name@example.com" />
      </FormField>
      <FormField
        name="password"
        label="密码"
        required
        rules={[{ length: [8, 32], message: '密码至少 8 位' }]}
      >
        <PasswordBox />
      </FormField>
      <FormField
        name="confirmation"
        label="确认密码"
        required
        rules={[{ equals: 'password', message: '两次输入的密码不一致' }]}
      >
        <PasswordBox />
      </FormField>
      <Button type="submit" variant="primary" loading={submitting}>
        提交校验
      </Button>
    </Form>
  );
}
