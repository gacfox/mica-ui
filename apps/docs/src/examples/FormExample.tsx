import { useState } from 'react';
import { Button, CheckBoxGroup, Form, FormField, TextBox, useToast } from '@gacfox/mica-ui';

export default function FormExample() {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  return (
    <Form
      initialValues={{ name: '', email: '', permissions: ['read'] }}
      dirtyOnly
      scrollToError
      onSubmittingChange={setSubmitting}
      onFinish={() => {
        toast.success('校验通过');
      }}
    >
      <FormField name="name" label="姓名" required>
        <TextBox />
      </FormField>
      <FormField name="email" label="邮箱" rules={[{ type: 'email', message: '邮箱格式不正确' }]}>
        <TextBox />
      </FormField>
      <FormField name="permissions" label="权限">
        <CheckBoxGroup
          options={[
            { value: 'read', label: '读取' },
            { value: 'write', label: '编辑' },
          ]}
        />
      </FormField>
      <Button type="submit" variant="primary" loading={submitting}>
        提交变更
      </Button>
    </Form>
  );
}
