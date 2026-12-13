import { describe, expect, it } from 'vitest';
import { EditableRowsStore } from '../index';

interface Row {
  id?: number;
  name: string;
  price: number;
}

describe('EditableRowsStore', () => {
  it('tracks inserted, updated and deleted rows', () => {
    const original: Row = { id: 1, name: 'A', price: 10 };
    const store = new EditableRowsStore<Row>('id', [original]);
    store.appendRow({ id: 2, name: 'B', price: 20 });
    store.updateRow(1, { price: 15 });
    store.deleteRow(1);
    store.appendRow({ id: 3, name: 'C', price: 30 });
    expect(store.getSnapshot().changes.inserted).toEqual([
      { id: 2, name: 'B', price: 20 },
      { id: 3, name: 'C', price: 30 },
    ]);
    expect(store.getSnapshot().changes.updated).toEqual([]);
    expect(store.getSnapshot().changes.deleted).toEqual([{ id: 1, name: 'A', price: 15 }]);
  });

  it('accepts and rejects changes', () => {
    const store = new EditableRowsStore<Row>('id', [{ id: 1, name: 'A', price: 10 }]);
    store.updateRow(1, { price: 20 });
    store.appendRow({ id: 2, name: 'B', price: 30 });
    store.rejectChanges();
    expect(store.getSnapshot().rows).toEqual([{ id: 1, name: 'A', price: 10 }]);
    store.updateRow(1, { price: 20 });
    store.acceptChanges();
    expect(store.getSnapshot().changes).toEqual({ inserted: [], updated: [], deleted: [] });
    expect(store.getSnapshot().rows).toEqual([{ id: 1, name: 'A', price: 20 }]);
  });

  it('assigns temporary keys to new rows', () => {
    const store = new EditableRowsStore<Row>('id', []);
    store.appendRow({ name: 'New', price: 1 });
    const row = store.getSnapshot().rows[0]!;
    expect(row.id).toBeUndefined();
    expect(store.getSnapshot().changes.inserted).toEqual([row]);
    expect(store.getSnapshot().rows).toHaveLength(1);
  });
});
