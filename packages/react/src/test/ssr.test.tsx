// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Button,
  ComboBox,
  DataGrid,
  Dialog,
  Form,
  FormField,
  GridColumn,
  MicaProvider,
  TextBox,
} from '../index';

describe('SSR', () => {
  it('renders components without accessing browser globals', () => {
    const html = renderToString(
      <MicaProvider theme="ink-black">
        <Button>Save</Button>
        <Form initialValues={{ name: '' }}>
          <FormField name="name" label="Name">
            <TextBox />
          </FormField>
        </Form>
        <DataGrid rows={[{ id: 1, name: 'SSR row' }]} rowKey="id">
          <GridColumn field="name" title="Name" />
        </DataGrid>
        <ComboBox options={[]} defaultOpen />
        <Dialog open title="SSR dialog">
          Dialog body
        </Dialog>
      </MicaProvider>,
    );
    expect(html).toContain('Save');
    expect(html).toContain('SSR row');
    expect(html).not.toContain('SSR dialog');
  });
});
