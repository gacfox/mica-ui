import { describe, expect, it, vi } from 'vitest';
import { DataSource, type DataQuery } from '../index';

const result = { rows: [{ id: 1 }], total: 1 };

describe('DataSource', () => {
  it('deduplicates concurrent requests and caches results', async () => {
    const loader = vi.fn(async (_query: DataQuery) => result);
    const source = new DataSource({ load: loader });
    const [first, second] = await Promise.all([source.load(), source.load()]);
    expect(first).toBe(result);
    expect(second).toBe(result);
    expect(loader).toHaveBeenCalledTimes(1);
    await source.load();
    expect(loader).toHaveBeenCalledTimes(1);
    expect(source.getSnapshot().rows).toEqual(result.rows);
  });

  it('cancels stale queries and keeps the newest result', async () => {
    const loader = vi.fn(
      (query: DataQuery, signal: AbortSignal) =>
        new Promise<{ rows: Array<{ id: number }>; total: number }>((resolve, reject) => {
          signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
          if (query.page === 2) resolve({ rows: [{ id: 2 }], total: 20 });
        }),
    );
    const source = new DataSource({ load: loader });
    const stale = source.setQuery({ page: 1 });
    const staleExpectation = expect(stale).rejects.toThrow();
    const current = source.setQuery({ page: 2 });
    expect(await current).toEqual({ rows: [{ id: 2 }], total: 20 });
    await staleExpectation;
    expect(source.getSnapshot().rows).toEqual([{ id: 2 }]);
    expect(source.getSnapshot().query.page).toBe(2);
    expect(source.getSnapshot().loading).toBe(false);
  });

  it('retries failed requests and exposes terminal errors', async () => {
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('Temporary'))
      .mockResolvedValueOnce(result);
    const source = new DataSource({ load: loader, retries: 1, cacheTime: 0 });
    expect(await source.load()).toBe(result);
    expect(loader).toHaveBeenCalledTimes(2);
    const failing = new DataSource({
      load: async () => {
        throw new Error('Offline');
      },
    });
    await expect(failing.load()).rejects.toThrow('Offline');
    expect(failing.getSnapshot().error).toEqual(new Error('Offline'));
  });

  it('resets the page when filters change', async () => {
    const source = new DataSource({ load: async () => result, initialQuery: { page: 4 } });
    await source.setQuery({ filters: { status: 'available' } });
    expect(source.getSnapshot().query).toMatchObject({ page: 1, filters: { status: 'available' } });
  });
});
