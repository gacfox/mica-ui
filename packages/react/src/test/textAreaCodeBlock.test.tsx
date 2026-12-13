import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, CodeBlock, Form, FormField, TextArea } from '../index';

describe('TextArea', () => {
  it('edits text and displays character count', async () => {
    const user = userEvent.setup();
    render(<TextArea aria-label="Description" maxLength={20} showCount />);
    await user.type(screen.getByRole('textbox', { name: 'Description' }), 'Mica');
    expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue('Mica');
    expect(screen.getByText('4 / 20')).toBeInTheDocument();
  });

  it('binds to Form', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(
      <Form initialValues={{ description: '' }} onFinish={onFinish}>
        <FormField name="description" label="Description">
          <TextArea />
        </FormField>
        <Button type="submit">Submit</Button>
      </Form>,
    );
    await user.type(screen.getByLabelText('Description'), 'Multi-line content');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith({ description: 'Multi-line content' }),
    );
  });

  it('resizes automatically within row limits', () => {
    const { rerender } = render(
      <TextArea value="a" onChange={() => undefined} autoSize={{ minRows: 2, maxRows: 4 }} />,
    );
    const textarea = screen.getByRole('textbox');
    Object.defineProperty(textarea, 'scrollHeight', { configurable: true, value: 140 });
    rerender(
      <TextArea value="longer" onChange={() => undefined} autoSize={{ minRows: 2, maxRows: 4 }} />,
    );
    expect(textarea.style.height).toBe('80px');
    expect(textarea.style.overflowY).toBe('auto');
  });
});

describe('CodeBlock', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('copies code and displays line numbers', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const onCopy = vi.fn();
    render(<CodeBlock code={'const a = 1;\nconst b = 2;'} showLineNumbers onCopy={onCopy} />);
    expect(screen.getByText('01')).toBeInTheDocument();
    expect(screen.getByText('02')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '已复制' })).toBeInTheDocument());
    expect(writeText).toHaveBeenCalledWith('const a = 1;\nconst b = 2;');
    expect(onCopy).toHaveBeenCalledWith('const a = 1;\nconst b = 2;');
  });

  it('uses the clipboard fallback when the API is unavailable', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand });
    render(<CodeBlock code="fallback" />);
    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() => expect(execCommand).toHaveBeenCalledWith('copy'));
    expect(screen.getByRole('button', { name: '已复制' })).toBeInTheDocument();
  });

  it('reports clipboard failures', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) },
    });
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: vi.fn().mockReturnValue(false),
    });
    const onCopyError = vi.fn();
    render(<CodeBlock code="denied" onCopyError={onCopyError} />);
    await user.click(screen.getByRole('button', { name: '复制' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '复制失败' })).toBeInTheDocument(),
    );
    expect(onCopyError).toHaveBeenCalledTimes(1);
  });
});
