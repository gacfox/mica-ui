import { useCallback, useSyncExternalStore } from 'react';
import { FormStore } from './formStore';

export function useFieldArray<Values extends Record<string, unknown>, T = unknown>(
  form: FormStore<Values>,
  name: keyof Values & string,
) {
  useSyncExternalStore(form.subscribe, form.getSnapshot, form.getSnapshot);
  const value = form.getValue(name);
  const fields: T[] = Array.isArray(value) ? (value as T[]) : [];

  const append = useCallback(
    (item: T) => {
      form.setValue(name, [...fields, item]);
    },
    [form, name, fields],
  );

  const remove = useCallback(
    (index: number) => {
      form.setValue(
        name,
        fields.filter((_, fieldIndex) => fieldIndex !== index),
      );
    },
    [form, name, fields],
  );

  const move = useCallback(
    (from: number, to: number) => {
      const next = [...fields];
      const [item] = next.splice(from, 1);
      if (item !== undefined) next.splice(to, 0, item);
      form.setValue(name, next);
    },
    [form, name, fields],
  );

  return { fields, append, remove, move };
}
