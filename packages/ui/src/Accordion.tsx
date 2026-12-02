import { useId, useState, type ReactNode } from 'react';
import { Card } from './Card';
import { cn } from './class-names';
import { ChevronDown, type IconComponent } from './icons';

export interface AccordionProps {
  title: ReactNode;
  /** Short summary shown beside the title, e.g. a count when collapsed. */
  badge?: ReactNode;
  badgeClassName?: string;
  icon?: IconComponent;
  iconClassName?: string;
  /** Optional links or buttons placed beside the toggle without nesting interactive elements. */
  actions?: ReactNode;
  defaultOpen?: boolean;
  isPlayful?: boolean;
  as?: 'h2' | 'h3';
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

/**
 * A collapsible section card so detailed progress and lists can be tucked away
 * on long screens while keeping a summary visible in the header.
 */
export function Accordion({
  title,
  badge,
  badgeClassName,
  icon: Icon,
  iconClassName,
  actions,
  defaultOpen = true,
  isPlayful = false,
  as: Heading = 'h2',
  children,
  className,
  contentClassName,
}: AccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const headingId = useId();
  const panelId = useId();

  return (
    <Card as="section" aria-labelledby={headingId} isPlayful={isPlayful} className={cn('overflow-hidden', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 sm:px-6">
        <Heading id={headingId} className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => setIsOpen((current) => !current)}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-xl py-0.5 text-left transition-colors',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iris-500',
            )}
          >
            {Icon ? <Icon className={cn('size-5 shrink-0 text-iris-500', iconClassName)} /> : null}
            <span className="min-w-0 truncate text-lg font-black tracking-tight text-ink">{title}</span>
            {badge !== undefined && badge !== null ? (
              <span
                className={cn(
                  'shrink-0 rounded-lg border border-line bg-surface-sunk px-2 py-0.5 text-[0.6875rem] font-bold text-ink-muted',
                  badgeClassName,
                )}
              >
                {badge}
              </span>
            ) : null}
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'ml-auto size-5 shrink-0 text-ink-muted transition-transform duration-200',
                isOpen && 'rotate-180',
              )}
            />
          </button>
        </Heading>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>

      {isOpen ? (
        <div id={panelId} className={cn('border-t border-line-soft/80 px-5 pb-6 pt-5 sm:px-7 sm:pb-7', contentClassName)}>
          {children}
        </div>
      ) : null}
    </Card>
  );
}
