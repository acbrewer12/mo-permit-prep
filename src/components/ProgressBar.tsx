interface Props {
  value: number;
  max: number;
  label: string;
  tone?: 'primary' | 'success';
  size?: 'sm' | 'md';
}

export function ProgressBar({ value, max, label, tone = 'primary', size = 'sm' }: Props) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div
      className={`bar bar--${size}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} of ${max}`}
    >
      <span className={`bar__fill bar__fill--${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
