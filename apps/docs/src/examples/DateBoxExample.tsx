import { DateBox } from '@gacfox/mica-ui';

export default function DateBoxExample() {
  return <DateBox defaultValue={new Date()} showTime showSeconds={false} />;
}
