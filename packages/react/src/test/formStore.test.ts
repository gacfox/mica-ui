import { describe, expect, it } from 'vitest';
import { FormStore, getPath, setPath } from '../index';

describe('FormStore', () => {
  it('updates nested values immutably', () => {
    const initial = { user: { name: 'Ada', roles: ['admin'] }, enabled: true };
    const next = setPath(initial, 'user.name', 'Grace');
    expect(next).not.toBe(initial);
    expect(next.user).not.toBe(initial.user);
    expect(initial.user.name).toBe('Ada');
    expect(getPath(next, 'user.name')).toBe('Grace');
  });

  it('validates required fields and resets state', async () => {
    const form = new FormStore({ name: '' });
    form.registerField('name', [{ required: true }]);
    expect(await form.validateField('name')).toBe('该字段为必填项');
    form.setValue('name', 'Mica');
    expect(await form.validateField('name')).toBeUndefined();
    expect(form.getSnapshot().dirty.name).toBe(true);
    form.reset();
    expect(form.getSnapshot().values.name).toBe('');
    expect(form.getSnapshot().dirty).toEqual({});
  });

  it('ignores stale asynchronous validation results', async () => {
    let rejectStale!: (message: string) => void;
    const form = new FormStore({ name: 'bad' });
    form.registerField('name', [
      {
        validator: async (value) => {
          if (value !== 'bad') return undefined;
          return new Promise<string>((resolve) => {
            rejectStale = resolve;
          });
        },
      },
    ]);
    const stale = form.validateField('name');
    form.setValue('name', 'good');
    const current = form.validateField('name');
    await current;
    rejectStale('Stale error');
    await stale;
    expect(form.getSnapshot().errors.name).toBeUndefined();
    expect(form.getSnapshot().validating.name).toBe(false);
  });

  it('turns validator exceptions into field errors and clears validating state', async () => {
    const form = new FormStore({ name: 'bad' });
    form.registerField('name', [
      {
        validator: async () => {
          throw new Error('Validation unavailable');
        },
      },
    ]);
    expect(await form.validateField('name')).toBe('Validation unavailable');
    expect(form.getSnapshot().errors.name).toBe('Validation unavailable');
    expect(form.getSnapshot().validating.name).toBe(false);
  });
});
