import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import type { FormHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { FormStore, type FormErrors, type FormRule, type FormValues } from '../core/formStore';
import { cx } from '../internal/utils';

interface FormContextValue {
  store: FormStore<any>;
  labelWidth: number | string;
  labelPosition: 'top' | 'left';
  validateOnChange: boolean;
  validateOnBlur: boolean;
}

const FormContext = createContext<FormContextValue | null>(null);

export interface FieldBinding {
  id: string;
  name: string;
  value: unknown;
  error?: string;
  validating: boolean;
  setValue: (value: unknown) => void;
  blur: () => void;
}

export const FieldBindingContext = createContext<FieldBinding | null>(null);

export function useForm<Values extends FormValues>(
  initialValues: Values = {} as Values,
): FormStore<Values> {
  const ref = useRef<FormStore<Values> | null>(null);
  if (!ref.current) ref.current = new FormStore(initialValues);
  return ref.current;
}

export interface FormProps<Values extends FormValues = FormValues> extends Omit<
  FormHTMLAttributes<HTMLFormElement>,
  'onChange' | 'onSubmit'
> {
  form?: FormStore<Values>;
  initialValues?: Values;
  onFinish?: (values: Values) => void | Promise<void>;
  onFinishFailed?: (errors: FormErrors) => void;
  onValuesChange?: (changed: { name: string; value: unknown }, values: Values) => void;
  labelWidth?: number | string;
  labelPosition?: 'top' | 'left';
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  validateOnSubmit?: boolean;
  dirtyOnly?: boolean;
  onSubmittingChange?: (submitting: boolean) => void;
  scrollToError?: boolean;
}

export function Form<Values extends FormValues = FormValues>({
  form,
  initialValues,
  onFinish,
  onFinishFailed,
  onValuesChange,
  labelWidth = 90,
  labelPosition = 'left',
  validateOnChange = false,
  validateOnBlur = true,
  validateOnSubmit = true,
  dirtyOnly = false,
  onSubmittingChange,
  scrollToError = true,
  className,
  children,
  ...props
}: FormProps<Values>) {
  const fallbackForm = useForm<Values>(initialValues ?? ({} as Values));
  const store = form ?? fallbackForm;
  const changeRef = useRef(onValuesChange);
  changeRef.current = onValuesChange;
  const context = useMemo<FormContextValue>(
    () => ({ store, labelWidth, labelPosition, validateOnChange, validateOnBlur }),
    [store, labelWidth, labelPosition, validateOnChange, validateOnBlur],
  );

  return (
    <FormContext.Provider value={context}>
      <form
        {...props}
        className={cx('mica-form', className)}
        noValidate={props.noValidate ?? true}
        onReset={(event) => {
          props.onReset?.(event);
          if (!event.defaultPrevented) store.reset();
        }}
        onSubmit={async (event) => {
          event.preventDefault();
          const formElement = event.currentTarget;
          store.incrementSubmitCount();
          store.setSubmitting(true);
          onSubmittingChange?.(true);
          try {
            const errors = validateOnSubmit ? await store.validate() : {};
            if (Object.keys(errors).length) {
              onFinishFailed?.(errors);
              if (scrollToError) {
                const first = Object.keys(errors)[0];
                if (first)
                  formElement
                    .querySelector<HTMLElement>(`[data-field="${CSS.escape(first)}"]`)
                    ?.scrollIntoView?.({ block: 'nearest' });
              }
            } else {
              await onFinish?.(dirtyOnly ? store.getDirtyValues() : store.getSnapshot().values);
            }
          } finally {
            store.setSubmitting(false);
            onSubmittingChange?.(false);
          }
        }}
      >
        <FormDispatch
          store={store}
          onChange={(name, value) =>
            changeRef.current?.({ name, value }, store.getSnapshot().values)
          }
        />
        {children}
      </form>
    </FormContext.Provider>
  );
}

function FormDispatch({
  store,
  onChange,
}: {
  store: FormStore<any>;
  onChange: (name: string, value: unknown) => void;
}) {
  const previous = useRef(store.getSnapshot().values);
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  useEffect(() => {
    const oldValues = previous.current;
    const newValues = snapshot.values;
    if (oldValues === newValues) return;
    const names = new Set([...Object.keys(oldValues), ...Object.keys(newValues)]);
    names.forEach((name) => {
      if (oldValues[name] !== newValues[name] && store.getSnapshot().dirty[name])
        onChange(name, newValues[name]);
    });
    previous.current = newValues;
  }, [snapshot.values, store, onChange]);
  return null;
}

export interface FormFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  name: string;
  label?: ReactNode;
  rules?: FormRule<any>[];
  required?: boolean;
  help?: ReactNode;
  labelWidth?: number | string;
  labelPosition?: 'top' | 'left';
  children: ReactNode;
}

export function FormField({
  name,
  label,
  rules = [],
  required = false,
  help,
  labelWidth,
  labelPosition,
  className,
  children,
  ...props
}: FormFieldProps) {
  const form = useContext(FormContext);
  if (!form) throw new Error('FormField must be used inside Form');
  const { store, validateOnChange, validateOnBlur } = form;
  const fieldId = useId();
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  useEffect(() => store.registerField(name), [store, name]);
  useEffect(() => {
    store.setRules(
      name,
      required && !rules.some((rule) => rule.required)
        ? [
            { required: true, message: `${typeof label === 'string' ? label : '该字段'}为必填项` },
            ...rules,
          ]
        : rules,
    );
  }, [store, name, rules, required, label]);
  const binding = useMemo<FieldBinding>(
    () => ({
      id: fieldId,
      name,
      value:
        snapshot.values &&
        name
          .split('.')
          .reduce<unknown>(
            (value, key) =>
              value !== null && typeof value === 'object'
                ? (value as Record<string, unknown>)[key]
                : undefined,
            snapshot.values,
          ),
      error: snapshot.errors[name],
      validating: Boolean(snapshot.validating[name]),
      setValue: (value) => {
        store.setValue(name, value);
        if (validateOnChange) void store.validateField(name);
      },
      blur: () => {
        store.touch(name);
        if (validateOnBlur) void store.validateField(name);
      },
    }),
    [fieldId, name, snapshot, store, validateOnChange, validateOnBlur],
  );
  const position = labelPosition ?? form.labelPosition;
  const errorId = `${fieldId}-error`;

  return (
    <div
      {...props}
      data-field={name}
      className={cx(
        'mica-form-field',
        `mica-form-field--${position}`,
        binding.error && 'is-invalid',
        className,
      )}
    >
      {label != null && (
        <label
          htmlFor={fieldId}
          className="mica-form-field__label"
          style={{ width: position === 'left' ? (labelWidth ?? form.labelWidth) : undefined }}
        >
          {(required || rules.some((rule) => rule.required)) && (
            <span className="mica-form-field__required">*</span>
          )}
          {label}
        </label>
      )}
      <div className="mica-form-field__control">
        <FieldBindingContext.Provider value={binding}>{children}</FieldBindingContext.Provider>
        {binding.validating && <span className="mica-form-field__validating">校验中…</span>}
        {binding.error ? (
          <div className="mica-form-field__error" id={errorId} role="alert">
            {binding.error}
          </div>
        ) : (
          help != null && <div className="mica-form-field__help">{help}</div>
        )}
      </div>
    </div>
  );
}
