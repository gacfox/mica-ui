import { RadioGroup } from '@gacfox/mica-ui';

export default function RadioGroupExample() {
  return (
    <RadioGroup
      defaultValue="classic"
      options={[
        { value: 'classic', label: '经典' },
        { value: 'modern', label: '现代' },
      ]}
    />
  );
}
