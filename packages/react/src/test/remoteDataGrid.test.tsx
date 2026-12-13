import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataGrid, DataSource, GridColumn } from '../index';

interface Row {
  id: number;
  name: string;
}

describe('DataGrid with DataSource', () => {
  it('loads remote rows and forwards sort queries', async () => {
    const user = userEvent.setup();
    const source = new DataSource<Row>({
      load: async () => ({ rows: [{ id: 1, name: 'Remote row' }], total: 1 }),
    });
    render(
      <DataGrid dataSource={source} rowKey="id">
        <GridColumn<Row> field="name" title="Name" sortable />
      </DataGrid>,
    );
    expect(await screen.findByText('Remote row')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Name' }));
    await waitFor(() =>
      expect(source.getSnapshot().query).toMatchObject({
        page: 1,
        sorts: [{ field: 'name', order: 'ascend' }],
      }),
    );
  });
});
