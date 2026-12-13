import { Children, isValidElement } from 'react';
import type { HTMLAttributes, ReactElement, ReactNode } from 'react';
import { cx, useControllableState } from '../internal/utils';
import { Panel, type PanelProps } from './Panel';

export interface AccordionPanelProps extends Omit<
  PanelProps,
  'collapsed' | 'defaultCollapsed' | 'onCollapsedChange' | 'collapsible'
> {
  panelKey: string;
}

export function AccordionPanel(props: AccordionPanelProps) {
  return <Panel {...props} collapsible />;
}

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  children?: ReactNode;
  activeKeys?: string[];
  defaultActiveKeys?: string[];
  onChange?: (activeKeys: string[]) => void;
  multiple?: boolean;
}

export function Accordion({
  children,
  activeKeys,
  defaultActiveKeys = [],
  onChange,
  multiple = false,
  className,
  ...props
}: AccordionProps) {
  const [active, setActive] = useControllableState({
    value: activeKeys,
    defaultValue: defaultActiveKeys,
    onChange,
  });
  const panels = Children.toArray(children).filter(
    (child): child is ReactElement<AccordionPanelProps> =>
      isValidElement<AccordionPanelProps>(child),
  );
  return (
    <div {...props} className={cx('mica-accordion', className)}>
      {panels.map((panel) => {
        const { panelKey, ...panelProps } = panel.props;
        const expanded = active.includes(panelKey);
        return (
          <Panel
            {...panelProps}
            key={panelKey}
            collapsible
            collapsed={!expanded}
            onCollapsedChange={(collapsed) => {
              if (collapsed) setActive(active.filter((key) => key !== panelKey));
              else setActive(multiple ? [...active, panelKey] : [panelKey]);
            }}
          />
        );
      })}
    </div>
  );
}
