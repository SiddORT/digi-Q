import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  // DigiQ v2.1 §3.1 — sole cva owner; colours come from index.css tokens (docs/ui/digiq-unified-addendum.md).
  'dq-button inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] text-sm font-semibold transition-colors duration-[var(--dq-transition-fast)] ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dq-blue)] disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'border border-[var(--dq-blue)] bg-[var(--dq-blue)] text-white hover:border-[var(--dq-blue-strong)] hover:bg-[var(--dq-blue-strong)] active:border-[var(--dq-blue-pressed)] active:bg-[var(--dq-blue-pressed)] disabled:border-[var(--dq-primary-disabled-bg)] disabled:bg-[var(--dq-primary-disabled-bg)] disabled:text-[var(--text-muted)]',
        destructive:
          'border border-[var(--dq-destructive)] bg-[var(--dq-destructive)] text-white hover:border-[var(--dq-destructive-hover)] hover:bg-[var(--dq-destructive-hover)] active:border-[var(--dq-destructive-pressed)] active:bg-[var(--dq-destructive-pressed)] disabled:border-[var(--feedback-error-border)] disabled:bg-[var(--feedback-error-border)] disabled:text-[#7F1D1D]',
        outline:
          'border border-[var(--dq-primary-light)] bg-[var(--dq-surface)] text-[var(--dq-blue)] hover:bg-[var(--surface-selected)] active:bg-[var(--dq-primary-light)] disabled:border-[var(--dq-line)] disabled:bg-[var(--surface-hover)] disabled:text-[var(--text-disabled)]',
        secondary:
          'border border-[var(--dq-line)] bg-[var(--dq-surface)] text-[var(--ink)] hover:bg-[var(--surface-hover)] active:bg-[var(--dq-section-bg)] disabled:bg-[var(--dq-disabled-bg)] disabled:text-[var(--text-disabled)]',
        ghost: 'border border-transparent bg-transparent text-[var(--dq-blue)] hover:bg-[var(--dq-section-bg)] active:bg-[var(--dq-line)] disabled:text-[var(--text-disabled)] disabled:bg-transparent',
        link: 'border-0 bg-transparent p-0 text-[var(--dq-blue)] underline-offset-4 hover:underline disabled:text-[var(--text-disabled)]',
      },
      size: {
        default: 'h-10 min-h-10 px-4',
        sm: 'h-8 min-h-8 px-3 text-[length:var(--type-label)]',
        lg: 'h-11 min-h-11 px-4',
        icon: 'h-10 w-10 min-h-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
