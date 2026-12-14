import { useState } from 'react';
import { Button, Dialog, Form, FormField, TextBox, useToast } from '@gacfox/mica-ui';

export default function FormExample() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        编辑资料
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="编辑个人资料"
        width={400}
        modal
        closeOnEscape
        closeOnMaskClick={false}
        footer={
          <div className="demo-inline">
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button variant="primary" type="submit" form="profile-form">
              保存
            </Button>
          </div>
        }
      >
        <Form
          id="profile-form"
          initialValues={{ name: 'Ada', email: 'ada@example.com' }}
          onFinish={() => {
            setOpen(false);
            toast.success('资料已保存');
          }}
        >
          <FormField name="name" label="姓名" required>
            <TextBox autoFocus />
          </FormField>
          <FormField
            name="email"
            label="邮箱"
            required
            rules={[{ type: 'email', message: '邮箱格式不正确' }]}
          >
            <TextBox />
          </FormField>
        </Form>
      </Dialog>
    </>
  );
}
