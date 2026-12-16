import { progressPercent } from '../lib/format';

interface Props {
  collected: number;
  target: number;
  className?: string;
}

export function ProgressBar({ collected, target, className = '' }: Props) {
  const pct = progressPercent(collected, target);
  return (
    <div className={`progress-wrap ${className}`}>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="progress-meta">
        <span className="num">{collected.toLocaleString('ka-GE')}₾</span>
        <span>{pct}%</span>
        <span className="num">{target.toLocaleString('ka-GE')}₾</span>
      </div>
    </div>
  );
}
