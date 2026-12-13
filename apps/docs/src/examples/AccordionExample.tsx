import { Accordion, AccordionPanel } from '@gacfox/mica-ui';

export default function AccordionExample() {
  return (
    <Accordion defaultActiveKeys={['a']}>
      <AccordionPanel panelKey="a" title="通用设置">
        通用设置内容
      </AccordionPanel>
      <AccordionPanel panelKey="b" title="高级设置">
        高级设置内容
      </AccordionPanel>
    </Accordion>
  );
}
