import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SideMenu, type TreeNode } from '../index';

const data: TreeNode[] = [
  {
    key: 'system',
    label: 'System',
    children: [
      { key: 'users', label: 'Users' },
      {
        key: 'security',
        label: 'Security',
        children: [{ key: 'roles', label: 'Roles' }],
      },
    ],
  },
  { key: 'reports', label: 'Reports' },
];

describe('SideMenu collapsed navigation', () => {
  it('shows a floating submenu for collapsed roots', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<SideMenu data={data} collapsed onSelect={onSelect} />);
    await user.hover(screen.getByRole('button', { name: 'System' }));
    expect(await screen.findByText('Users')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Users' }));
    expect(onSelect).toHaveBeenCalledWith('users', data[0]?.children?.[0]);
    await waitFor(() =>
      expect(screen.queryByRole('menuitem', { name: 'Users' })).not.toBeInTheDocument(),
    );
  });

  it('opens nested floating groups and selects leaves', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<SideMenu data={data} collapsed onSelect={onSelect} />);
    await user.hover(screen.getByRole('button', { name: 'System' }));
    await user.hover(await screen.findByRole('menuitem', { name: /Security/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Roles' }));
    expect(onSelect).toHaveBeenCalledWith('roles', {
      key: 'roles',
      label: 'Roles',
    });
  });

  it('selects a leaf root directly when collapsed', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<SideMenu data={data} collapsed onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: 'Reports' }));
    expect(onSelect).toHaveBeenCalledWith('reports', data[1]);
    expect(screen.getByRole('button', { name: 'Reports' })).toHaveClass('is-selected');
  });
});
