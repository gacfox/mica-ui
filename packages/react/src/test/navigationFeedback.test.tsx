import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  Menu,
  MenuButton,
  MenuItem,
  MessagerProvider,
  MicaProvider,
  ToastProvider,
  useMessager,
  useToast,
} from '../index';

describe('MenuButton', () => {
  it('invokes actions and closes the popup', async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn();
    render(
      <MenuButton
        menu={
          <Menu onItemClick={onItemClick}>
            <MenuItem value="edit">Edit</MenuItem>
          </Menu>
        }
      >
        Actions
      </MenuButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(onItemClick).toHaveBeenCalledWith('edit');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });
});

function FeedbackExample({ onResult }: { onResult: (value: boolean) => void }) {
  const messager = useMessager();
  const toast = useToast();
  return (
    <>
      <Button
        onClick={() => {
          void messager.confirm('Delete this item?').then(onResult);
        }}
      >
        Delete
      </Button>
      <Button onClick={() => toast.success('Saved', 0)}>Notify</Button>
    </>
  );
}

describe('Feedback providers', () => {
  it('resolves confirm and displays persistent toast', async () => {
    const user = userEvent.setup();
    const onResult = vi.fn();
    render(
      <MicaProvider>
        <MessagerProvider>
          <ToastProvider>
            <FeedbackExample onResult={onResult} />
          </ToastProvider>
        </MessagerProvider>
      </MicaProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByText('Delete this item?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '确定' }));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith(true));
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByText('Saved')).toBeInTheDocument();
  });
});
