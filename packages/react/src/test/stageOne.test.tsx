import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  CheckBoxGroup,
  ContextMenu,
  Form,
  FormField,
  LoadingOverlay,
  Menu,
  MenuItem,
  MessagerProvider,
  Pagination,
  Popover,
  RadioGroup,
  SearchBox,
  Tooltip,
  useContextMenu,
  useMessager,
} from '../index';

function ContextExample() {
  const menu = useContextMenu();
  return (
    <>
      <Button onContextMenu={menu.openAt}>Right click</Button>
      <ContextMenu open={menu.open} position={menu.position} onClose={menu.close}>
        <Menu>
          <MenuItem value="edit">Edit</MenuItem>
        </Menu>
      </ContextMenu>
    </>
  );
}

function ProgressExample() {
  const messager = useMessager();
  const [handle, setHandle] = useState<ReturnType<
    ReturnType<typeof useMessager>['progress']
  > | null>(null);
  return (
    <>
      <Button onClick={() => setHandle(messager.progress({ title: 'Import', value: 10 }))}>
        Start
      </Button>
      <Button onClick={() => handle?.update(60, 'Almost done')}>Update</Button>
      <Button onClick={() => handle?.close()}>Close progress</Button>
    </>
  );
}

describe('stage one capabilities', () => {
  it('shows and hides tooltip through the overlay', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Helpful text">
        <Button>Hover</Button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole('button', { name: 'Hover' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Helpful text');
    await user.unhover(screen.getByRole('button', { name: 'Hover' }));
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('opens a context menu at coordinates and closes on outside click', async () => {
    const user = userEvent.setup();
    render(<ContextExample />);
    const button = screen.getByRole('button', { name: 'Right click' });
    fireContextMenu(button);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    await user.click(document.body);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('allocates increasing overlay z-index values', () => {
    render(
      <>
        <Popover open position={{ x: 10, y: 10 }}>
          First
        </Popover>
        <Popover open position={{ x: 20, y: 20 }}>
          Second
        </Popover>
      </>,
    );
    const popovers = document.querySelectorAll<HTMLElement>('.mica-popover');
    const first = Number(popovers[0]?.style.zIndex);
    const second = Number(popovers[1]?.style.zIndex);
    expect(second).toBeGreaterThan(first);
  });

  it('renders loading overlay', () => {
    render(
      <LoadingOverlay text="Saving">
        <p>Form content</p>
      </LoadingOverlay>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Saving');
    expect(screen.getByText('Form content')).toBeInTheDocument();
  });

  it('updates and closes Messager progress', async () => {
    const user = userEvent.setup();
    render(
      <MessagerProvider>
        <ProgressExample />
      </MessagerProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '10');
    await user.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
    expect(screen.getByText('Almost done')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close progress' }));
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('binds option groups to form values', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    const options = [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
    ];
    render(
      <Form initialValues={{ permissions: [], style: 'classic' }} onFinish={onFinish}>
        <FormField name="permissions" label="Permissions">
          <CheckBoxGroup options={options} />
        </FormField>
        <FormField name="style" label="Style">
          <RadioGroup
            options={[
              { value: 'classic', label: 'Classic' },
              { value: 'modern', label: 'Modern' },
            ]}
          />
        </FormField>
        <Button type="submit">Submit</Button>
      </Form>,
    );
    await user.click(screen.getByRole('checkbox', { name: 'Beta' }));
    await user.click(screen.getByRole('radio', { name: 'Modern' }));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith({ permissions: ['b'], style: 'modern' }),
    );
  });

  it('searches by selected category', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(
      <SearchBox
        categories={[
          { value: 'title', label: '标题' },
          { value: 'author', label: '作者' },
        ]}
        onSearch={onSearch}
      />,
    );
    await user.click(screen.getByRole('button', { name: '标题' }));
    await user.click(screen.getByRole('menuitem', { name: '作者' }));
    await user.type(screen.getByRole('textbox'), 'Mica{Enter}');
    expect(onSearch).toHaveBeenCalledWith('Mica', 'author');
  });

  it('supports pagination first/last/manual/refresh', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onRefresh = vi.fn();
    render(
      <Pagination
        total={100}
        defaultPage={2}
        pageSize={10}
        layout={['first', 'prev', 'pages', 'next', 'last', 'manual', 'refresh', 'total']}
        onChange={onChange}
        onRefresh={onRefresh}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Last page' }));
    expect(onChange).toHaveBeenLastCalledWith(10, 10);
    const manual = screen.getByRole('textbox', { name: 'Page number' });
    await user.clear(manual);
    await user.type(manual, '4{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(4, 10);
    await user.click(screen.getByRole('button', { name: 'First page' }));
    expect(onChange).toHaveBeenLastCalledWith(1, 10);
    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});

function fireContextMenu(element: HTMLElement) {
  element.dispatchEvent(
    new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 50 }),
  );
}
