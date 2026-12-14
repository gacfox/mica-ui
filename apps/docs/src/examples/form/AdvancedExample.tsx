import { useSyncExternalStore } from 'react';
import { Button, Form, FormField, TextBox, useForm, useToast } from '@gacfox/mica-ui';

const emptyValues = { name: '', department: '', note: '' };

export default function AdvancedExample() {
  const toast = useToast();
  const form = useForm(emptyValues);
  const snapshot = useSyncExternalStore(form.subscribe, form.getSnapshot, form.getSnapshot);

  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <Form
        form={form}
        dirtyOnly
        onFinish={(values) => {
          toast.success(JSON.stringify(values));
        }}
      >
        <FormField name="name" label="姓名">
          <TextBox />
        </FormField>
        <FormField name="department" label="部门">
          <TextBox />
        </FormField>
        <FormField name="note" label="备注">
          <TextBox />
        </FormField>
      </Form>
      <div className="demo-inline">
        <Button
          size="small"
          onClick={() => {
            form.load({ name: 'Ada', department: '研发部', note: '来自远程加载' });
            toast.info('已加载远程数据');
          }}
        >
          加载数据
        </Button>
        <Button size="small" onClick={() => form.reset()}>
          重置
        </Button>
        <Button
          size="small"
          onClick={() => {
            void form.validateFields(['name']).then((errors) => {
              toast.info(errors.name ?? 'name 校验通过');
            });
          }}
        >
          只校验姓名
        </Button>
        <Button size="small" variant="text" onClick={() => form.clear()}>
          清空
        </Button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: 8,
          fontSize: 12,
          background: '#f5f5f5',
          borderRadius: 4,
          overflowX: 'auto',
        }}
      >
        {JSON.stringify(
          {
            values: snapshot.values,
            dirty: snapshot.dirty,
            errors: snapshot.errors,
            isSubmitting: snapshot.isSubmitting,
            submitCount: snapshot.submitCount,
          },
          null,
          2,
        )}
      </pre>
    </div>
  );
}
