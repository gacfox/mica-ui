import { useState } from 'react';
import { Button, Drawer, Form, FormField, TextBox } from '@gacfox/mica-ui';

export default function DrawerExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        打开 Drawer
      </Button>
      <Drawer open={open} onOpenChange={setOpen} title="编辑资料" placement="right" width={380}>
        <Form initialValues={{ name: '' }} onFinish={() => setOpen(false)}>
          <FormField name="name" label="姓名" required>
            <TextBox />
          </FormField>
          <Button type="submit" variant="primary">
            保存
          </Button>
        </Form>
      </Drawer>
    </>
  );
}
