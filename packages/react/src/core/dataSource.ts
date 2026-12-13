import type { GridSort } from '../components/DataGrid';

export interface DataQuery {
  page: number;
  pageSize: number;
  search?: string;
  filters?: Record<string, unknown>;
  sorts?: GridSort[];
}

export interface DataResult<T> {
  rows: T[];
  total: number;
}

export interface DataSourceSnapshot<T> extends DataResult<T> {
  query: DataQuery;
  loading: boolean;
  error: unknown;
  loadedAt?: number;
}

export interface DataSourceOptions<T> {
  load: (query: DataQuery, signal: AbortSignal) => Promise<DataResult<T>>;
  initialQuery?: Partial<DataQuery>;
  cacheTime?: number;
  retries?: number;
}

interface CacheEntry<T> {
  result: DataResult<T>;
  timestamp: number;
}

function stableSerialize(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableSerialize).join(',')}]`;
  return `{${Object.entries(value as Record<string, unknown>)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, item]) => `${JSON.stringify(key)}:${stableSerialize(item)}`)
    .join(',')}}`;
}

export class DataSource<T> {
  private loader: DataSourceOptions<T>['load'];
  private cacheTime: number;
  private retries: number;
  private snapshot: DataSourceSnapshot<T>;
  private listeners = new Set<() => void>();
  private cache = new Map<string, CacheEntry<T>>();
  private requestVersion = 0;
  private controller?: AbortController;
  private inFlight?: { key: string; promise: Promise<DataResult<T>> };

  constructor(options: DataSourceOptions<T>) {
    this.loader = options.load;
    this.cacheTime = options.cacheTime ?? 30_000;
    this.retries = options.retries ?? 0;
    this.snapshot = {
      rows: [],
      total: 0,
      query: { page: 1, pageSize: 20, ...options.initialQuery },
      loading: false,
      error: undefined,
    };
  }

  getSnapshot = (): DataSourceSnapshot<T> => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private commit(patch: Partial<DataSourceSnapshot<T>>) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  private execute(key: string, query: DataQuery, signal: AbortSignal): Promise<DataResult<T>> {
    if (this.inFlight?.key === key) return this.inFlight.promise;
    const promise = (async () => {
      let lastError: unknown;
      for (let attempt = 0; attempt <= this.retries; attempt += 1) {
        try {
          const result = await this.loader(query, signal);
          this.cache.set(key, { result, timestamp: Date.now() });
          return result;
        } catch (error) {
          if (signal.aborted) throw error;
          lastError = error;
        }
      }
      throw lastError;
    })();
    this.inFlight = { key, promise };
    void promise
      .finally(() => {
        if (this.inFlight?.promise === promise) this.inFlight = undefined;
      })
      .catch(() => undefined);
    return promise;
  }

  async load(query: DataQuery = this.snapshot.query, force = false): Promise<DataResult<T>> {
    const key = stableSerialize(query);
    const cached = this.cache.get(key);
    if (!force && cached && this.cacheTime > 0 && Date.now() - cached.timestamp <= this.cacheTime) {
      this.requestVersion += 1;
      this.controller?.abort();
      this.commit({
        query,
        ...cached.result,
        loading: false,
        error: undefined,
        loadedAt: cached.timestamp,
      });
      return cached.result;
    }

    const deduplicated = this.inFlight?.key === key && this.controller;
    if (!deduplicated) this.controller?.abort();
    const controller = deduplicated || new AbortController();
    this.controller = controller;
    const version = ++this.requestVersion;
    this.commit({ query, loading: true, error: undefined });
    try {
      const result = await this.execute(key, query, controller.signal);
      if (version === this.requestVersion) {
        this.commit({ ...result, loading: false, error: undefined, loadedAt: Date.now() });
      }
      return result;
    } catch (error) {
      if (version === this.requestVersion && !controller.signal.aborted) {
        this.commit({ loading: false, error });
      }
      throw error;
    }
  }

  async setQuery(patch: Partial<DataQuery>, force = false): Promise<DataResult<T>> {
    const resetsPage =
      patch.filters !== undefined || patch.search !== undefined || patch.sorts !== undefined;
    const query = {
      ...this.snapshot.query,
      ...patch,
      page: patch.page ?? (resetsPage ? 1 : this.snapshot.query.page),
    };
    return this.load(query, force);
  }

  refresh(): Promise<DataResult<T>> {
    return this.load(this.snapshot.query, true);
  }

  invalidate() {
    this.cache.clear();
  }

  destroy() {
    this.requestVersion += 1;
    this.controller?.abort();
    this.listeners.clear();
    this.cache.clear();
  }
}
