import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib/utils';
import { RawSvg } from './fx';

/* ---------- Button (shadcn/ui style) ---------- */
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--red)] disabled:opacity-50 disabled:pointer-events-none active:scale-[.98]',
  {
    variants: {
      variant: {
        default: 'bg-ink text-paper hover:bg-[var(--red-deep)] hover:text-white',
        accent: 'bg-accent text-white hover:bg-[var(--red-deep)] shadow-[0_10px_30px_-10px_var(--glow)]',
        outline: 'border border-line-2 bg-transparent text-ink hover:bg-[var(--hover)]',
        ghost: 'bg-transparent text-ink hover:bg-[var(--hover)]',
        soft: 'bg-paper-2 text-ink hover:bg-paper-3',
        link: 'text-ink-2 underline-offset-4 hover:text-accent-ink hover:underline p-0 h-auto',
        danger: 'bg-[var(--danger-bg)] text-white hover:bg-[var(--danger-bg-hover)]',
      },
      size: {
        default: 'h-10 px-4',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
        none: '',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  ),
);
Button.displayName = 'Button';

/* ---------- Badge ---------- */
export function Badge({
  children,
  className,
  tone = 'default',
}: {
  children: React.ReactNode;
  className?: string;
  tone?: 'default' | 'accent' | 'ok' | 'outline';
}) {
  const tones: Record<string, string> = {
    default: 'bg-paper-2 text-ink-2 border-line',
    accent: 'bg-[var(--red-pale)] text-accent-ink border-transparent',
    ok: 'bg-[var(--ok-soft)] text-[var(--ok)] border-transparent',
    outline: 'bg-transparent text-muted border-line',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[.12em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ---------- Card ---------- */
export function Card({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-paper-2/70 shadow-[var(--shadow-soft)]',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/* ---------- Dialog (Radix) ---------- */
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  children,
  className,
  title,
  description,
}: {
  children: React.ReactNode;
  className?: string;
  title: string;
  description?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/55 data-[state=open]:animate-[fadeIn_.2s_ease]" />
      <DialogPrimitive.Content
        className={cn(
          'fixed left-1/2 top-1/2 z-[101] w-[min(560px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-paper p-7 shadow-[0_40px_120px_-30px_rgba(0,0,0,.5)] focus:outline-none',
          className,
        )}
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        {description ? <DialogPrimitive.Description className="sr-only">{description}</DialogPrimitive.Description> : null}
        {children}
        <DialogPrimitive.Close
          aria-label="Закрыть"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-[var(--hover)] hover:text-ink"
        >
          <span className="raw-svg block h-4 w-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

/* ---------- Tabs (Radix) ---------- */
export const Tabs = TabsPrimitive.Root;
export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn('inline-flex items-center gap-1 rounded-full border border-line bg-paper-2 p-1', className)}
    {...props}
  />
));
TabsList.displayName = 'TabsList';

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-muted transition-all hover:text-ink data-[state=active]:bg-ink data-[state=active]:text-paper',
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = 'TabsTrigger';

export const TabsContent = TabsPrimitive.Content;

/* ---------- Tooltip (Radix) ---------- */
export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;
export function TooltipContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={6}
        className={cn(
          'z-[120] rounded-md border border-line bg-ink px-2.5 py-1.5 text-xs font-medium text-paper shadow-lg',
          className,
        )}
      >
        {children}
        <TooltipPrimitive.Arrow className="fill-[var(--ink)]" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

/* ---------- Progress (Radix) ---------- */
export function Progress({ value, className, label }: { value: number; className?: string; label?: string }) {
  return (
    <ProgressPrimitive.Root
      value={value}
      aria-label={label}
      className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--line)]', className)}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out"
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </ProgressPrimitive.Root>
  );
}

/* ---------- Accordion (Radix) ---------- */
export const Accordion = AccordionPrimitive.Root;
export function AccordionItem({
  value,
  trigger,
  children,
  className,
}: {
  value: string;
  trigger: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AccordionPrimitive.Item value={value} className={cn('border-b border-line', className)}>
      <AccordionPrimitive.Header>
        <AccordionPrimitive.Trigger className="group flex w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-ink transition-colors hover:text-accent-ink">
          {trigger}
          <span className="raw-svg h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-data-[state=open]:rotate-45" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className="overflow-hidden text-base text-ink-2 data-[state=closed]:animate-[accUp_.2s_ease] data-[state=open]:animate-[accDown_.25s_ease]">
        <div className="pb-5">{children}</div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  );
}

/* ---------- Small helpers ---------- */
export function StatPill({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col items-end leading-none">
      <span className="eyebrow !text-[10px]">{label}</span>
      <span className="mt-1.5 font-mono text-sm font-bold tabular-nums text-ink">{value}</span>
    </div>
  );
}

export { RawSvg };
