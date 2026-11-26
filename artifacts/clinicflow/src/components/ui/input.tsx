import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-[var(--radius-control)] border border-[var(--dq-control-boundary)] bg-[var(--dq-surface)] px-3 py-2 text-sm text-[var(--ink)] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--ink)] placeholder:text-[var(--text-muted)] focus-visible:border-[var(--dq-blue)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dq-blue)] aria-[invalid=true]:border-[var(--dq-error)] read-only:border-[var(--dq-line)] read-only:bg-[var(--surface-hover)] read-only:text-[var(--soft)] disabled:cursor-not-allowed disabled:border-[var(--dq-line)] disabled:bg-[var(--dq-disabled-bg)] disabled:text-[var(--text-disabled)]',
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export { Input };
