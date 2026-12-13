export type FormValues = Record<string, unknown>;
export type FormErrors = Record<string, string | undefined>;

export interface FormRule<Values extends FormValues = FormValues> {
  required?: boolean;
  message?: string;
  type?: 'email' | 'url' | string;
  length?: [number, number];
  range?: [number, number];
  equals?: string;
  remote?: { url: string; paramName?: string; message?: string };
  debounce?: number;
  missingMessage?: string;
  invalidMessage?: string;
  min?: number;
  max?: number;
  pattern?: RegExp;
  validator?: (
    value: unknown,
    values: Values,
  ) => string | undefined | void | Promise<string | undefined | void>;
}

export interface FormSnapshot<Values extends FormValues = FormValues> {
  values: Values;
  errors: FormErrors;
  touched: Record<string, boolean>;
  dirty: Record<string, boolean>;
  validating: Record<string, boolean>;
  isSubmitting: boolean;
  submitCount: number;
}

export function getPath(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((value, key) => {
    return value !== null && typeof value === 'object'
      ? (value as Record<string, unknown>)[key]
      : undefined;
  }, source);
}

export function setPath<Values extends FormValues>(
  source: Values,
  path: string,
  nextValue: unknown,
): Values {
  const keys = path.split('.');
  const root: Record<string, unknown> = { ...source };
  let target = root;
  let original: unknown = source;
  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      target[key] = nextValue;
      return;
    }
    const originalChild =
      original !== null && typeof original === 'object'
        ? (original as Record<string, unknown>)[key]
        : undefined;
    const child: Record<string, unknown> =
      originalChild !== null && typeof originalChild === 'object'
        ? Array.isArray(originalChild)
          ? ([...originalChild] as unknown as Record<string, unknown>)
          : { ...originalChild }
        : {};
    target[key] = child;
    target = child;
    original = originalChild;
  });
  return root as Values;
}

function isEmpty(value: unknown): boolean {
  return value == null || value === '' || (Array.isArray(value) && value.length === 0);
}

export interface RuleDefinition {
  validator: (
    value: unknown,
    values: FormValues,
  ) => string | undefined | Promise<string | undefined>;
  message?: string;
}

const ruleRegistry = new Map<string, RuleDefinition>();

export function registerRule(
  name: string,
  definition: RuleDefinition | RuleDefinition['validator'],
) {
  ruleRegistry.set(name, {
    validator: typeof definition === 'function' ? definition : definition.validator,
    message: typeof definition === 'function' ? undefined : definition.message,
  });
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export class FormStore<Values extends FormValues = FormValues> {
  private snapshot: FormSnapshot<Values>;
  private initialValues: Values;
  private listeners = new Set<() => void>();
  private rules = new Map<string, FormRule<Values>[]>();
  private registeredFields = new Set<string>();
  private validationVersions = new Map<string, number>();
  private validationEnabled = true;

  constructor(initialValues: Values) {
    this.initialValues = initialValues;
    this.snapshot = {
      values: initialValues,
      errors: {},
      touched: {},
      dirty: {},
      validating: {},
      isSubmitting: false,
      submitCount: 0,
    };
  }

  getSnapshot = (): FormSnapshot<Values> => this.snapshot;
  getInitialValues = (): Values => this.initialValues;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private commit(patch: Partial<FormSnapshot<Values>>) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  getValue(name: string): unknown {
    return getPath(this.snapshot.values, name);
  }

  setValue(name: string, value: unknown) {
    const values = setPath(this.snapshot.values, name, value);
    this.commit({
      values,
      dirty: {
        ...this.snapshot.dirty,
        [name]: !Object.is(value, getPath(this.initialValues, name)),
      },
    });
  }

  setValues(values: Partial<Values>) {
    this.commit({ values: { ...this.snapshot.values, ...values } });
  }

  load(values: Values) {
    this.initialValues = values;
    this.validationVersions.forEach((version, name) =>
      this.validationVersions.set(name, version + 1),
    );
    this.commit({
      values,
      errors: {},
      touched: {},
      dirty: {},
      validating: {},
    });
  }

  clear() {
    const empty = (value: unknown): unknown => {
      if (Array.isArray(value)) return [];
      if (value instanceof Date) return null;
      if (value !== null && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, empty(child)]));
      }
      if (typeof value === 'boolean') return false;
      if (typeof value === 'number') return null;
      return '';
    };
    const values = empty(this.snapshot.values) as Values;
    this.commit({ values, errors: {}, touched: {}, validating: {} });
  }

  resetValidation() {
    this.validationVersions.forEach((version, name) =>
      this.validationVersions.set(name, version + 1),
    );
    this.commit({ errors: {}, touched: {}, validating: {} });
  }

  resetDirty() {
    this.initialValues = this.snapshot.values;
    this.commit({ dirty: {} });
  }

  setValidationEnabled(enabled: boolean) {
    this.validationEnabled = enabled;
    if (!enabled) this.resetValidation();
  }

  setSubmitting(isSubmitting: boolean) {
    this.commit({ isSubmitting });
  }

  getFieldNames(): string[] {
    return [...this.registeredFields];
  }

  getDirtyValues(): Values {
    return Object.entries(this.snapshot.dirty).reduce<Values>((result, [name, dirty]) => {
      return dirty ? setPath(result, name, this.getValue(name)) : result;
    }, {} as Values);
  }

  setError(name: string, error?: string) {
    if (this.snapshot.errors[name] === error) return;
    this.commit({ errors: { ...this.snapshot.errors, [name]: error } });
  }

  touch(name: string) {
    if (this.snapshot.touched[name]) return;
    this.commit({ touched: { ...this.snapshot.touched, [name]: true } });
  }

  setRules(name: string, rules: FormRule<Values>[]) {
    this.rules.set(name, rules);
  }

  registerField(name: string, rules: FormRule<Values>[] = []) {
    this.registeredFields.add(name);
    this.rules.set(name, rules);
    return () => {
      this.registeredFields.delete(name);
      this.rules.delete(name);
      this.validationVersions.set(name, (this.validationVersions.get(name) ?? 0) + 1);
    };
  }

  async validateField(name: string): Promise<string | undefined> {
    if (!this.validationEnabled) return undefined;
    const rules = this.rules.get(name) ?? [];
    const value = this.getValue(name);
    const version = (this.validationVersions.get(name) ?? 0) + 1;
    this.validationVersions.set(name, version);
    this.commit({ validating: { ...this.snapshot.validating, [name]: true } });

    let error: string | undefined;
    for (const rule of rules) {
      const fallback = rule.invalidMessage ?? rule.message;
      if (rule.required && isEmpty(value)) {
        error = rule.missingMessage ?? fallback ?? '该字段为必填项';
      } else if (
        !isEmpty(value) &&
        rule.type === 'email' &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))
      ) {
        error = fallback ?? '请输入有效的邮箱地址';
      } else if (!isEmpty(value) && rule.type === 'url') {
        try {
          new URL(String(value));
        } catch {
          error = fallback ?? '请输入有效的 URL';
        }
      } else if (!isEmpty(value) && rule.type && ruleRegistry.has(rule.type)) {
        const definition = ruleRegistry.get(rule.type)!;
        const result = await definition.validator(value, this.snapshot.values);
        if (result) error = fallback ?? definition.message ?? result;
      } else if (!isEmpty(value) && rule.length) {
        const [min, max] = rule.length;
        const size = Array.isArray(value) ? value.length : String(value).length;
        if (size < min || size > max) error = fallback ?? `长度必须在 ${min} 到 ${max} 之间`;
      } else if (!isEmpty(value) && rule.range) {
        const [min, max] = rule.range;
        const number = Number(value);
        if (!Number.isFinite(number) || number < min || number > max)
          error = fallback ?? `数值必须在 ${min} 到 ${max} 之间`;
      } else if (!isEmpty(value) && rule.equals) {
        if (!Object.is(value, getPath(this.snapshot.values, rule.equals)))
          error = fallback ?? '两次输入不一致';
      } else if (!isEmpty(value) && rule.remote) {
        if (rule.debounce) await wait(rule.debounce);
        const url = new URL(rule.remote.url, window.location.origin);
        url.searchParams.set(rule.remote.paramName ?? 'value', String(value));
        try {
          const response = await fetch(url);
          if (!response.ok) error = fallback ?? rule.remote.message ?? '远程校验失败';
          else {
            const result = (await response.json().catch(() => null)) as {
              valid?: boolean;
              message?: string;
            } | null;
            if (result?.valid === false)
              error = fallback ?? rule.remote.message ?? result.message ?? '远程校验失败';
          }
        } catch (remoteError) {
          error = fallback ?? (remoteError instanceof Error ? remoteError.message : '远程校验失败');
        }
      } else if (!isEmpty(value) && rule.min !== undefined) {
        const size = typeof value === 'number' ? value : String(value).length;
        if (size < rule.min) error = fallback ?? `不能小于或短于 ${rule.min}`;
      } else if (!isEmpty(value) && rule.max !== undefined) {
        const size = typeof value === 'number' ? value : String(value).length;
        if (size > rule.max) error = fallback ?? `不能大于或长于 ${rule.max}`;
      } else if (!isEmpty(value) && rule.pattern && !rule.pattern.test(String(value))) {
        error = fallback ?? '格式不正确';
      } else if (rule.validator) {
        try {
          const result = await rule.validator(value, this.snapshot.values);
          if (result) error = result;
        } catch (validationError) {
          error =
            validationError instanceof Error ? validationError.message : String(validationError);
        }
      }
      if (error) break;
    }

    if (this.validationVersions.get(name) !== version) return this.snapshot.errors[name];
    this.commit({
      errors: { ...this.snapshot.errors, [name]: error },
      validating: { ...this.snapshot.validating, [name]: false },
    });
    return error;
  }

  async validateFields(names?: string[]): Promise<FormErrors> {
    const fields = names ?? this.getFieldNames();
    await Promise.all(fields.map((name) => this.validateField(name)));
    return Object.fromEntries(
      fields
        .map((name) => [name, this.snapshot.errors[name]] as const)
        .filter(([, error]) => Boolean(error)),
    );
  }

  async validate(): Promise<FormErrors> {
    return this.validateFields();
  }

  async isValid(): Promise<boolean> {
    return Object.keys(await this.validate()).length === 0;
  }

  reset() {
    this.validationVersions.forEach((version, name) =>
      this.validationVersions.set(name, version + 1),
    );
    this.commit({
      values: this.initialValues,
      errors: {},
      touched: {},
      dirty: {},
      validating: {},
    });
  }

  incrementSubmitCount() {
    this.commit({ submitCount: this.snapshot.submitCount + 1 });
  }
}
