'use client';

import * as React from 'react';
import { Accordion } from '@base-ui/react/accordion';
import { ChevronDownIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

export interface AccordionEntry {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface StudioAccordionProps {
  items: AccordionEntry[];
  className?: string;
}

export function StudioAccordion({ items, className }: StudioAccordionProps) {
  return (
    <Accordion.Root
      className={cn(
        'divide-y divide-hairline overflow-hidden rounded-[20px] border border-hairline bg-pure',
        className
      )}
    >
      {items.map((item) => (
        <Accordion.Item key={item.id} value={item.id}>
          <Accordion.Header>
            <Accordion.Trigger
              data-cursor="interactive"
              className="group flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink transition-colors hover:bg-lilac/40 sm:px-6 sm:text-[15px]"
            >
              <span>{item.title}</span>
              <ChevronDownIcon
                size={18}
                className="text-brand-deep transition-transform duration-200 group-data-[panel-open]:rotate-180"
              />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="overflow-hidden text-sm leading-relaxed text-charcoal transition-[height] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <div className="px-5 pb-5 pt-0.5 sm:px-6">{item.content}</div>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
