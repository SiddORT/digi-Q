import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      'grid place-content-center peer h-[18px] w-[18px] shrink-0 rounded-[var(--radius-xs)] border border-[var(--dq-control-boundary)] bg-[var(--dq-surface)] hover:border-[var(--dq-blue)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dq-blue)] aria-[invalid=true]:border-[var(--dq-error)] disabled:cursor-not-allowed disabled:border-[var(--dq-line)] disabled:bg-[var(--dq-disabled-bg)] data-[state=checked]:border-[var(--dq-blue)] data-[state=checked]:bg-[var(--dq-blue)] data-[state=checked]:text-white data-[state=indeterminate]:border-[var(--dq-blue)] data-[state=indeterminate]:bg-[var(--dq-blue)] data-[state=indeterminate]:text-white disabled:data-[state=checked]:border-[var(--text-disabled)] disabled:data-[state=checked]:bg-[var(--text-disabled)]',
      'dq-checkbox',
      className,
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn('grid place-content-center text-current')}
    >
      <Check className="h-4 w-4" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
