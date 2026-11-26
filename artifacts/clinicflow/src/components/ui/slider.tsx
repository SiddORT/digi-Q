import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/lib/utils';

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex w-full touch-none select-none items-center',
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-[var(--dq-line)] data-[disabled]:bg-[var(--dq-disabled-bg)]">
      <SliderPrimitive.Range className="absolute h-full bg-[var(--dq-blue)] data-[disabled]:bg-[var(--text-disabled)]" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="relative block h-4 w-4 rounded-full border-2 border-[var(--dq-blue)] bg-[var(--dq-surface)] transition-colors after:absolute after:-inset-[14px] after:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dq-blue)] data-[disabled]:pointer-events-none data-[disabled]:border-[var(--text-disabled)]" />
  </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
