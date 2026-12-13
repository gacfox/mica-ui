import { ProgressBar } from '@gacfox/mica-ui';

export default function ProgressBarExample() {
  return (
    <div className="demo-progress-list">
      <ProgressBar value={65} />
      <ProgressBar value={100} status="success" />
    </div>
  );
}
