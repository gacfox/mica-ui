import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, CheckBox, Form, FormField, TextBox } from '../index';

describe('Form', () => {
  it('binds fields, validates and submits values', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(
      <Form initialValues={{ name: '', accepted: false }} onFinish={onFinish}>
        <FormField name="name" label="Name" required>
          <TextBox />
        </FormField>
        <FormField name="accepted" label="Accepted">
          <CheckBox>Accept</CheckBox>
        </FormField>
        <Button type="submit">Submit</Button>
      </Form>,
    );
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Name为必填项');
    await user.type(screen.getByLabelText(/Name/), 'Mica');
    await user.click(screen.getByRole('checkbox', { name: /Accept/ }));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ name: 'Mica', accepted: true }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
