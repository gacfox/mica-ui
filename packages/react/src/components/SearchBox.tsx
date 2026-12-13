import { forwardRef } from 'react';
import { SearchIcon } from '../internal/icons';
import { useControllableState } from '../internal/utils';
import { useMica } from '../theme/MicaProvider';
import { TextBox, type TextBoxProps } from './TextBox';
import { Menu } from './Menu';
import { MenuItem } from './Menu';
import { MenuButton } from './MenuButton';

export interface SearchCategory {
  value: string;
  label: string;
}

export interface SearchBoxProps extends TextBoxProps {
  onSearch?: (value: string, category?: string) => void;
  searchIcon?: boolean;
  categories?: SearchCategory[];
  category?: string;
  defaultCategory?: string;
  onCategoryChange?: (category: string) => void;
}

export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(function SearchBox(
  {
    onSearch,
    searchIcon = true,
    value,
    defaultValue = '',
    onChange,
    disabled,
    onKeyDown,
    categories,
    category,
    defaultCategory,
    onCategoryChange,
    addonBefore,
    ...props
  },
  ref,
) {
  const { locale } = useMica();
  const [currentValue, setCurrentValue] = useControllableState({ value, defaultValue, onChange });
  const [currentCategory, setCurrentCategory] = useControllableState({
    value: category,
    defaultValue: defaultCategory ?? categories?.[0]?.value ?? '',
    onChange: onCategoryChange,
  });
  const categoryLabel = categories?.find((item) => item.value === currentCategory)?.label;
  return (
    <TextBox
      {...props}
      ref={ref}
      value={currentValue}
      disabled={disabled}
      onChange={(nextValue, _event) => setCurrentValue(nextValue)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && event.key === 'Enter')
          onSearch?.(event.currentTarget.value, currentCategory || undefined);
      }}
      addonBefore={
        categories?.length ? (
          <>
            <MenuButton
              className="mica-search__category"
              disabled={disabled}
              menu={
                <Menu onItemClick={(key) => setCurrentCategory(String(key))}>
                  {categories.map((item) => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Menu>
              }
            >
              {categoryLabel ?? currentCategory}
            </MenuButton>
            {addonBefore}
          </>
        ) : (
          addonBefore
        )
      }
      addonAfter={
        searchIcon ? (
          <button
            type="button"
            className="mica-input__search"
            aria-label={locale.searchText}
            disabled={disabled}
            onClick={() => onSearch?.(currentValue, currentCategory || undefined)}
          >
            <SearchIcon />
            <span>{locale.searchText}</span>
          </button>
        ) : undefined
      }
    />
  );
});
