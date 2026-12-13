import { useRef, useSyncExternalStore } from 'react';

export type RowChangeType = 'inserted' | 'updated' | 'deleted';

export interface RowChanges<T> {
  inserted: T[];
  updated: T[];
  deleted: T[];
}

interface ChangeRecord<T> {
  type: RowChangeType;
  row: T;
}

export interface EditableRowsSnapshot<T> {
  rows: T[];
  changes: RowChanges<T>;
}

export class EditableRowsStore<T> {
  private baseline: T[];
  private currentRows: T[];
  private records = new Map<unknown, ChangeRecord<T>>();
  private listeners = new Set<() => void>();
  private snapshot: EditableRowsSnapshot<T>;
  private temporaryId = 0;
  private temporaryKeys = new WeakMap<object, unknown>();

  constructor(
    private rowKey: keyof T | ((row: T) => unknown),
    initialRows: T[],
  ) {
    this.baseline = [...initialRows];
    this.currentRows = [...initialRows];
    this.snapshot = { rows: this.currentRows, changes: this.getChanges() };
  }

  private key(row: T): unknown {
    const value = typeof this.rowKey === 'function' ? this.rowKey(row) : row[this.rowKey];
    if (value == null && row !== null && typeof row === 'object') {
      let temporary = this.temporaryKeys.get(row);
      if (!temporary) {
        this.temporaryId += 1;
        temporary = `mica-new-${this.temporaryId}`;
        this.temporaryKeys.set(row, temporary);
      }
      return temporary;
    }
    return value;
  }

  private commit() {
    this.snapshot = { rows: [...this.currentRows], changes: this.getChanges() };
    this.listeners.forEach((listener) => listener());
  }

  getSnapshot = (): EditableRowsSnapshot<T> => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getChanges(): RowChanges<T> {
    return {
      inserted: [...this.records.values()]
        .filter((record) => record.type === 'inserted')
        .map((record) => record.row),
      updated: [...this.records.values()]
        .filter((record) => record.type === 'updated')
        .map((record) => record.row),
      deleted: [...this.records.values()]
        .filter((record) => record.type === 'deleted')
        .map((record) => record.row),
    };
  }

  setRows(rows: T[]) {
    this.baseline = [...rows];
    this.currentRows = [...rows];
    this.records.clear();
    this.commit();
  }

  appendRow(row: T) {
    this.currentRows.push(row);
    this.records.set(this.key(row), { type: 'inserted', row });
    this.commit();
  }

  insertRow(index: number, row: T) {
    this.currentRows.splice(Math.max(0, Math.min(index, this.currentRows.length)), 0, row);
    this.records.set(this.key(row), { type: 'inserted', row });
    this.commit();
  }

  updateRow(key: unknown, patch: Partial<T>) {
    const index = this.currentRows.findIndex((row) => this.key(row) === key);
    if (index < 0) return;
    const previous = this.currentRows[index]!;
    const next = { ...previous, ...patch };
    this.currentRows[index] = next;
    const type = this.records.get(key)?.type === 'inserted' ? 'inserted' : 'updated';
    this.records.set(key, { type, row: next });
    this.commit();
  }

  deleteRow(key: unknown) {
    const index = this.currentRows.findIndex((row) => this.key(row) === key);
    if (index < 0) return;
    const [removed] = this.currentRows.splice(index, 1);
    if (!removed) return;
    if (this.records.get(key)?.type === 'inserted') this.records.delete(key);
    else this.records.set(key, { type: 'deleted', row: removed });
    this.commit();
  }

  acceptChanges() {
    this.baseline = [...this.currentRows];
    this.records.clear();
    this.commit();
  }

  rejectChanges() {
    this.currentRows = [...this.baseline];
    this.records.clear();
    this.commit();
  }
}

export function useEditableRows<T>(rowKey: keyof T | ((row: T) => unknown), initialRows: T[]) {
  const ref = useRef<EditableRowsStore<T> | null>(null);
  if (!ref.current) ref.current = new EditableRowsStore(rowKey, initialRows);
  const store = ref.current;
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { store, snapshot };
}
