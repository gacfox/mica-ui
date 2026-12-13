import { RadioButton } from '@gacfox/mica-ui';

export default function RadioButtonExample() {
  return (
    <div role="radiogroup" aria-label="风格" className="demo-inline">
      <RadioButton name="theme" value="classic" defaultChecked>
        经典
      </RadioButton>
      <RadioButton name="theme" value="modern">
        现代
      </RadioButton>
    </div>
  );
}
