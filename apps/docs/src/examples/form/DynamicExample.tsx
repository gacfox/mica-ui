import {
  Button,
  Form,
  FormField,
  TextBox,
  useFieldArray,
  useForm,
  useToast,
} from '@gacfox/mica-ui';

interface User {
  name: string;
  email: string;
}

export default function DynamicExample() {
  const toast = useToast();
  const form = useForm<{ users: User[] }>({ users: [{ name: '', email: '' }] });
  const users = useFieldArray<{ users: User[] }, User>(form, 'users');
  return (
    <Form
      form={form}
      onFinish={(values) => {
        toast.success(`提交了 ${values.users.length} 位用户`);
      }}
    >
      {users.fields.map((_user, index) => (
        <div key={index} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <FormField name={`users.${index}.name`} label={`姓名 ${index + 1}`} required>
            <TextBox placeholder="姓名" />
          </FormField>
          <FormField
            name={`users.${index}.email`}
            label="邮箱"
            rules={[{ type: 'email', message: '邮箱格式不正确' }]}
          >
            <TextBox placeholder="邮箱" />
          </FormField>
          <Button
            size="small"
            variant="danger"
            style={{ marginTop: 22 }}
            onClick={() => users.remove(index)}
          >
            删除
          </Button>
        </div>
      ))}
      <div className="demo-inline">
        <Button size="small" onClick={() => users.append({ name: '', email: '' })}>
          添加用户
        </Button>
        <Button
          size="small"
          onClick={() => users.move(users.fields.length - 1, 0)}
          disabled={users.fields.length < 2}
        >
          移动最后一项到首位
        </Button>
        <Button type="submit" size="small" variant="primary">
          提交
        </Button>
      </div>
    </Form>
  );
}
