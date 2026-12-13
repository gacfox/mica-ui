import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, Form, FormField, RadioButton } from '../index';

describe('RadioButton', () => {
  it('supports native uncontrolled groups and defaultChecked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <div role="radiogroup" aria-label="Style">
        <RadioButton name="style" value="classic" defaultChecked onChange={onChange}>
          Classic
        </RadioButton>
        <RadioButton name="style" value="modern" onChange={onChange}>
          Modern
        </RadioButton>
      </div>,
    );
    const classic = screen.getByRole('radio', { name: 'Classic' });
    const modern = screen.getByRole('radio', { name: 'Modern' });
    expect(classic).toBeChecked();
    await user.click(modern);
    expect(modern).toBeChecked();
    expect(classic).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('modern');
  });

  it('supports controlled groups', async () => {
    const user = userEvent.setup();
    function Example() {
      const [value, setValue] = useState('classic');
      return (
        <>
          <RadioButton
            name="controlled"
            value="classic"
            checked={value === 'classic'}
            onChange={(next) => setValue(String(next))}
          >
            Classic
          </RadioButton>
          <RadioButton
            name="controlled"
            value="modern"
            checked={value === 'modern'}
            onChange={(next) => setValue(String(next))}
          >
            Modern
          </RadioButton>
        </>
      );
    }
    render(<Example />);
    const classic = screen.getByRole('radio', { name: 'Classic' });
    const modern = screen.getByRole('radio', { name: 'Modern' });
    await user.click(modern);
    expect(modern).toBeChecked();
    expect(classic).not.toBeChecked();
  });

  it('binds a radio group to Form', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(
      <Form initialValues={{ style: 'classic' }} onFinish={onFinish}>
        <FormField name="style" label="Style">
          <div role="radiogroup" aria-label="Form style">
            <RadioButton name="form-style" value="classic">
              Classic
            </RadioButton>
            <RadioButton name="form-style" value="modern">
              Modern
            </RadioButton>
          </div>
        </FormField>
        <Button type="submit">Submit</Button>
      </Form>,
    );
    await user.click(screen.getByRole('radio', { name: 'Modern' }));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ style: 'modern' }));
  });
});
