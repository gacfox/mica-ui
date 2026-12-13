import { MaskedBox } from '@gacfox/mica-ui';

export default function MaskedBoxExample() {
  return (
    <MaskedBox
      mask="XX-0000"
      tokenRules={{ X: /[A-F]/i }}
      placeholder="AF-1234"
      aria-label="设备编号"
    />
  );
}
