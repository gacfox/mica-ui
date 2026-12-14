import { useContext } from 'react';
import type { ReactNode } from 'react';
import { CloseIcon } from '../internal/icons';
import { cx, useControllableState } from '../internal/utils';
import { ComboBox, type ComboBoxProps, type ComboValue } from './ComboBox';
import { FieldBindingContext } from './Form';

export interface TagRenderState {
  value: ComboValue;
  label: ReactNode;
  index: number;
  remove: () => void;
}

export interface TagBoxProps extends Omit<
  ComboBoxProps,
  'value' | 'defaultValue' | 'onChange' | 'multiple'
> {
  value?: ComboValue[];
  defaultValue?: ComboValue[];
  onChange?: (value: ComboValue[]) => void;
  maxTags?: number;
  tagClosable?: boolean;
  renderTag?: (state: TagRenderState) => ReactNode;
  onTagClick?: (value: ComboValue, index: number) => void;
}

export function TagBox({
  value,
  defaultValue = [],
  onChange,
  options = [],
  maxTags,
  tagClosable = true,
  renderTag,
  onTagClick,
  className,
  ...props
}: TagBoxProps) {
  const field = useContext(FieldBindingContext);
  const external = value !== undefined ? value : (field ? (field.value as ComboValue[]) : undefined);
  const [selected, setSelected] = useControllableState({ value: external, defaultValue });
  function update(nextValues: ComboValue[]) {
    const next = maxTags === undefined ? nextValues : nextValues.slice(0, maxTags);
    setSelected(next);
    onChange?.(next);
    field?.setValue(next);
  }
  return (
    <div className={cx('mica-tag-box', className)}>
      {selected.length > 0 && (
        <div className="mica-tag-box__tags">
          {selected.map((item, index) => {
            const option = options.find((entry) => entry.value === item);
            const label = option?.label ?? item;
            const remove = () => update(selected.filter((value) => value !== item));
            if (renderTag) {
              return (
                <span className="mica-tag" key={item} onClick={() => onTagClick?.(item, index)}>
                  {renderTag({ value: item, label, index, remove })}
                </span>
              );
            }
            return (
              <span className="mica-tag" key={item} onClick={() => onTagClick?.(item, index)}>
                {label}
                {tagClosable && (
                  <button
                    type="button"
                    aria-label={`Remove ${label}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      remove();
                    }}
                  >
                    <CloseIcon size={11} />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}
      <ComboBox
        {...props}
        options={options}
        multiple
        value={selected}
        onChange={(next) => update(Array.isArray(next) ? next : next == null ? [] : [next])}
      />
    </div>
  );
}
