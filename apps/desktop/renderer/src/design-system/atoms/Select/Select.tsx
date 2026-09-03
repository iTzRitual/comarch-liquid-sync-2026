import * as React from 'react';
import { cn } from '../../foundations/cn';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'h-10 rounded-md border border-border bg-surface-base px-3 pr-8',
        'font-ui text-[14px] leading-5 text-text-primary',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-interactive-primary',
        'focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  ),
);
Select.displayName = 'Select';
