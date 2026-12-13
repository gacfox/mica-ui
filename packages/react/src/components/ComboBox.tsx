import {
  forwardRef,
  Fragment,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { ChevronDownIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { MicaPortal, useMica } from '../theme/MicaProvider';
import { FieldBindingContext } from './Form';
import { DataSource } from '../core/dataSource';
import { TextBox, type TextBoxProps } from './TextBox';

export type ComboValue = string | number;
export interface ComboOption {
  value: ComboValue;
  label: string;
  disabled?: boolean;
  group?: string;
}

export interface ComboBoxProps extends Omit<
  TextBoxProps,
  'value' | 'defaultValue' | 'onChange' | 'readOnly' | 'onClear'
> {
  options?: ComboOption[];
  dataSource?: DataSource<ComboOption>;
  value?: ComboValue | ComboValue[] | null;
  defaultValue?: ComboValue | ComboValue[] | null;
  onChange?: (value: ComboValue | ComboValue[] | null) => void;
  multiple?: boolean;
  filterable?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  renderOption?: (option: ComboOption, selected: boolean) => ReactNode;
  notFoundContent?: ReactNode;
  groupField?: keyof ComboOption | string;
  groupFormatter?: (group: string) => ReactNode;
  groupPosition?: 'static' | 'sticky';
  limitToList?: boolean;
  searchDelay?: number;
  maxSelectedLabels?: number;
  selectedCountText?: (count: number) => string;
  errorText?: ReactNode;
}

export const ComboBox = forwardRef<HTMLInputElement, ComboBoxProps>(function ComboBox(
  {
    options: optionData,
    dataSource,
    value,
    defaultValue = null,
    onChange,
    multiple = false,
    filterable = true,
    open,
    defaultOpen = false,
    onOpenChange,
    renderOption,
    notFoundContent,
    groupField,
    groupFormatter,
    groupPosition = 'static',
    limitToList = false,
    searchDelay = 0,
    maxSelectedLabels,
    selectedCountText,
    errorText,
    placeholder,
    disabled,
    clearable,
    addonAfter,
    onKeyDown,
    onBlur,
    id,
    invalid,
    wrapperClassName,
    ...props
  },
  forwardedRef,
) {
  const { locale } = useMica();
  const fallback = useRef<DataSource<ComboOption> | null>(null);
  if (!fallback.current)
    fallback.current = new DataSource<ComboOption>({ load: async () => ({ rows: [], total: 0 }) });
  const source = dataSource ?? fallback.current;
  const sourceSnapshot = useSyncExternalStore(
    source.subscribe,
    source.getSnapshot,
    source.getSnapshot,
  );
  const options = dataSource ? sourceSnapshot.rows : (optionData ?? []);
  useEffect(() => {
    if (dataSource) void dataSource.load().catch(() => undefined);
  }, [dataSource]);
  const field = useContext(FieldBindingContext);
  const listId = useId();
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const initialValues =
    defaultValue == null ? [] : Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  const [innerValues, setInnerValues] = useState<ComboValue[]>(initialValues);
  const externalValue =
    value !== undefined ? value : (field?.value as ComboValue | ComboValue[] | null | undefined);
  const selectedValues =
    externalValue !== undefined
      ? externalValue == null
        ? []
        : Array.isArray(externalValue)
          ? externalValue
          : [externalValue]
      : innerValues;
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [popupStyle, setPopupStyle] = useState<CSSProperties>({});
  const searchTimer = useRef<number | undefined>(undefined);
  const selectedLabels = selectedValues.map(
    (item) => options.find((option) => option.value === item)?.label ?? String(item),
  );
  const displayValue =
    maxSelectedLabels !== undefined && selectedLabels.length > maxSelectedLabels
      ? (selectedCountText?.(selectedLabels.length) ?? `已选 ${selectedLabels.length} 项`)
      : selectedLabels.join(', ');
  const visibleOptions = useMemo(() => {
    if (!filterable || !search) return options;
    const normalized = search.toLocaleLowerCase();
    return options.filter((option) => option.label.toLocaleLowerCase().includes(normalized));
  }, [filterable, options, search]);

  useEffect(() => () => window.clearTimeout(searchTimer.current), []);
  useEffect(() => {
    if (!isOpen) return;
    const updatePosition = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const maxHeight = Math.min(260, Math.max(120, window.innerHeight - rect.bottom - 8));
      setPopupStyle({ top: rect.bottom + 2, left: rect.left, minWidth: rect.width, maxHeight });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    const handleOutside = (event: PointerEvent) => {
      if (
        !rootRef.current?.contains(event.target as Node) &&
        !listRef.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('pointerdown', handleOutside);
    };
  }, [isOpen, setOpen]);

  function openPanel() {
    if (disabled) return;
    setSearch('');
    setActiveIndex(
      Math.max(
        0,
        visibleOptions.findIndex((option) => !option.disabled),
      ),
    );
    setOpen(true);
  }

  function updateSelection(next: ComboValue[]) {
    if (externalValue === undefined) setInnerValues(next);
    const result = multiple ? next : (next[0] ?? null);
    onChange?.(result);
    field?.setValue(result);
  }

  function selectOption(option: ComboOption) {
    if (option.disabled) return;
    const selected = selectedValues.includes(option.value);
    const next = multiple
      ? selected
        ? selectedValues.filter((item) => item !== option.value)
        : [...selectedValues, option.value]
      : [option.value];
    updateSelection(next);
    setSearch('');
    if (!multiple) {
      setOpen(false);
      inputRef.current?.focus();
    }
  }

  function moveActive(direction: number) {
    if (!visibleOptions.length) return;
    let next = activeIndex;
    for (let count = 0; count < visibleOptions.length; count += 1) {
      next = (next + direction + visibleOptions.length) % visibleOptions.length;
      if (!visibleOptions[next]?.disabled) break;
    }
    setActiveIndex(next);
    listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
  }

  return (
    <span ref={rootRef} className={cx('mica-combo', wrapperClassName)}>
      <TextBox
        {...props}
        ref={(node) => {
          inputRef.current = node;
          if (typeof forwardedRef === 'function') forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        bindToForm={false}
        id={id ?? field?.id}
        invalid={invalid || Boolean(field?.error)}
        role="combobox"
        aria-autocomplete={filterable ? 'list' : 'none'}
        aria-expanded={isOpen}
        aria-controls={listId}
        value={isOpen && filterable ? search : displayValue}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={!filterable || !isOpen}
        clearable={clearable && selectedValues.length > 0}
        onClear={() => {
          updateSelection([]);
          setSearch('');
        }}
        onClick={openPanel}
        onBlur={(event) => {
          if (
            limitToList &&
            search &&
            !options.some((option) => option.label === search) &&
            !disabled
          ) {
            setSearch('');
            setOpen(false);
          }
          onBlur?.(event);
          field?.blur();
        }}
        onChange={(next) => {
          setSearch(next);
          if (!isOpen) setOpen(true);
          setActiveIndex(0);
          if (dataSource) {
            window.clearTimeout(searchTimer.current);
            searchTimer.current = window.setTimeout(() => {
              void dataSource.setQuery({ search: next }).catch(() => undefined);
            }, searchDelay);
          }
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!isOpen) openPanel();
            else moveActive(event.key === 'ArrowDown' ? 1 : -1);
          } else if (event.key === 'Enter' && isOpen) {
            event.preventDefault();
            const option = visibleOptions[activeIndex];
            if (option) selectOption(option);
          } else if (event.key === 'Escape') {
            setOpen(false);
          }
        }}
        addonAfter={
          <>
            {addonAfter}
            <button
              type="button"
              className="mica-input__action mica-combo__arrow"
              tabIndex={-1}
              disabled={disabled}
              data-open={isOpen ? 'true' : 'false'}
              aria-label={isOpen ? locale.collapseText : locale.expandText}
              onClick={() => (isOpen ? setOpen(false) : openPanel())}
            >
              <ChevronDownIcon />
            </button>
          </>
        }
      />
      {isOpen && (
        <MicaPortal>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            className="mica-combo__popup"
            style={popupStyle}
          >
            {visibleOptions.map((option, index) => {
              const selected = selectedValues.includes(option.value);
              const group = groupField
                ? String(option[groupField as keyof ComboOption] ?? '')
                : option.group;
              const previousGroup =
                index > 0 && groupField
                  ? String(visibleOptions[index - 1]?.[groupField as keyof ComboOption] ?? '')
                  : index > 0
                    ? visibleOptions[index - 1]?.group
                    : undefined;
              const showGroup = groupField && group !== previousGroup;
              return (
                <Fragment key={option.value}>
                  {showGroup && (
                    <li
                      className={cx('mica-combo__group', groupPosition === 'sticky' && 'is-sticky')}
                      role="presentation"
                    >
                      {groupFormatter?.(group ?? '') ?? group}
                    </li>
                  )}
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={option.disabled || undefined}
                    className={cx(
                      'mica-combo__option',
                      selected && 'is-selected',
                      index === activeIndex && 'is-active',
                      option.disabled && 'is-disabled',
                    )}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectOption(option)}
                  >
                    {multiple && <span className="mica-combo__check">{selected ? '✓' : ''}</span>}
                    {renderOption ? renderOption(option, selected) : option.label}
                  </li>
                </Fragment>
              );
            })}
            {sourceSnapshot.error != null && (
              <li className="mica-combo__error" role="alert">
                {errorText ?? String(sourceSnapshot.error)}
              </li>
            )}
            {sourceSnapshot.loading && <li className="mica-combo__empty">{locale.loadingText}</li>}
            {!sourceSnapshot.loading && !sourceSnapshot.error && visibleOptions.length === 0 && (
              <li className="mica-combo__empty">{notFoundContent ?? locale.emptyText}</li>
            )}
          </ul>
        </MicaPortal>
      )}
    </span>
  );
});
