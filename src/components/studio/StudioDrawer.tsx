'use client';

import * as React from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { AnimatePresence, m } from 'motion/react';
import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { CloseIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

interface StudioDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  widthClassName?: string;
}

export function StudioDrawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  widthClassName = 'max-w-md',
}: StudioDrawerProps) {
  const lenisRef = useLenis();

  React.useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (open) {
      lenis.stop();
    } else {
      lenis.start();
    }
    return () => {
      lenis.start();
    };
  }, [open, lenisRef]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal keepMounted>
            <Dialog.Backdrop
              render={
                <m.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 z-50 bg-ink/35 backdrop-blur-[2px]"
                />
              }
            />
            <Dialog.Popup
              render={
                <m.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 32, mass: 0.9 }}
                  className={cn(
                    'fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-hairline bg-alabaster shadow-[var(--shadow-elevated)] outline-none',
                    widthClassName
                  )}
                />
              }
            >
              <div className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-5">
                <div>
                  <Dialog.Title className="font-sans text-lg font-bold tracking-[-0.02em] text-ink">
                    {title}
                  </Dialog.Title>
                  {description && (
                    <Dialog.Description className="mt-0.5 text-xs text-charcoal">
                      {description}
                    </Dialog.Description>
                  )}
                </div>
                <Dialog.Close
                  aria-label="Close panel"
                  data-cursor="interactive"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-hairline bg-pure text-ink transition-colors hover:border-brand/50 hover:bg-lilac"
                >
                  <CloseIcon size={16} />
                </Dialog.Close>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
              {footer && (
                <div className="border-t border-hairline bg-pure px-6 py-4">{footer}</div>
              )}
            </Dialog.Popup>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
