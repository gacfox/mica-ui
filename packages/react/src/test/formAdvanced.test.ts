import { describe, expect, it } from 'vitest';
import { FormStore, registerRule, useFieldArray } from '../index';
import { renderHook, act } from '@testing-library/react';

describe('advanced FormStore workflows', () => {
  it('loads a new validation baseline and resets dirty state', async () => {
    const form = new FormStore({ name: '' });
    form.setValue('name', 'Ada');
    expect(form.getSnapshot().dirty.name).toBe(true);
    form.load({ name: 'Grace' });
    expect(form.getSnapshot().dirty).toEqual({});
    expect(form.getSnapshot().values.name).toBe('Grace');
    form.reset();
    expect(form.getSnapshot().values.name).toBe('Grace');
    form.setValue('name', 'Changed');
    form.resetDirty();
    expect(form.getSnapshot().dirty).toEqual({});
  });

  it('clears values and resets validation state', async () => {
    const form = new FormStore({ user: { name: '', tags: ['a'], enabled: true } });
    form.registerField('user.name', [{ required: true }]);
    expect(await form.validateField('user.name')).toBe('该字段为必填项');
    form.clear();
    expect(form.getSnapshot().values).toEqual({ user: { name: '', tags: [], enabled: false } });
    form.setValidationEnabled(false);
    expect(await form.validate()).toEqual({});
  });

  it('returns only dirty values including nested fields', () => {
    const form = new FormStore({ user: { name: 'Ada', city: 'London' }, enabled: true });
    form.setValue('user.city', 'Paris');
    form.setValue('enabled', false);
    expect(form.getDirtyValues()).toEqual({ user: { city: 'Paris' }, enabled: false });
  });

  it('validates length, range, equals and registered rules', async () => {
    registerRule('startsWithMica', (value) =>
      String(value).startsWith('Mica') ? undefined : 'Must start with Mica',
    );
    const form = new FormStore({ code: 'bad', age: 120, password: 'a', confirmation: 'b' });
    form.registerField('code', [{ length: [3, 8], type: 'startsWithMica' }]);
    form.registerField('age', [{ range: [0, 100] }]);
    form.registerField('confirmation', [{ equals: 'password' }]);
    expect(await form.validateField('code')).toBe('Must start with Mica');
    expect(await form.validateField('age')).toBe('数值必须在 0 到 100 之间');
    expect(await form.validateField('confirmation')).toBe('两次输入不一致');
    form.setValue('code', 'Mica UI');
    expect(await form.validateField('code')).toBeUndefined();
  });

  it('supports field arrays', () => {
    const form = new FormStore({ users: [{ name: 'Ada' }] });
    const { result } = renderHook(() => useFieldArray(form, 'users'));
    act(() => result.current.append({ name: 'Grace' }));
    expect(result.current.fields).toHaveLength(2);
    act(() => result.current.remove(0));
    expect(result.current.fields).toEqual([{ name: 'Grace' }]);
  });
});
