import { Loader2 } from '../../foundations/icons';
import { Text } from '../../atoms/Text';

export interface ProgressBarProps {
  label: string;
  done?: number;
  total?: number;
}

export function ProgressBar({ label, done, total }: ProgressBarProps) {
  const determinate = typeof done === 'number' && typeof total === 'number' && total > 0;
  const percent = determinate ? Math.round(Math.min(1, done / total) * 100) : 0;
  return (
    <div className="flex w-full items-center gap-3 border-b border-border bg-surface-base px-6 py-2">
      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-interactive-primary" aria-hidden="true" />
      <Text variant="caption-md" tone="secondary" className="shrink-0">{label}</Text>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted" role="progressbar" aria-label={label} aria-valuenow={determinate ? percent : undefined}>
        <div
          className={determinate ? 'h-full bg-interactive-primary' : 'h-full w-1/3 animate-pulse bg-interactive-primary'}
          style={determinate ? { width: `${percent}%` } : undefined}
        />
      </div>
      {determinate && <Text variant="caption-md" tone="secondary" className="shrink-0 tabular-nums">{percent}% · {done}/{total}</Text>}
    </div>
  );
}
