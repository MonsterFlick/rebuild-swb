'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function StudioInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      data-cursor="native"
      className={cn(
        'h-11 w-full rounded-[12px] border border-hairline bg-pure px-3.5 text-sm text-ink placeholder:text-muted transition-colors duration-200 outline-none focus:border-brand focus:ring-3 focus:ring-brand/15',
        className
      )}
      {...props}
    />
  );
}

export function StudioTextarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      data-cursor="native"
      className={cn(
        'w-full rounded-[12px] border border-hairline bg-pure px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-muted transition-colors duration-200 outline-none focus:border-brand focus:ring-3 focus:ring-brand/15',
        className
      )}
      {...props}
    />
  );
}

interface ChoiceChipsProps {
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  name?: string;
}

export function ChoiceChips({ options, value, onChange }: ChoiceChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            data-cursor="interactive"
            aria-pressed={selected}
            onClick={() => onChange(option)}
            className={cn(
              'cursor-pointer rounded-full border px-3.5 py-2 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98]',
              selected
                ? 'border-brand-deep bg-brand-deep text-pure shadow-[var(--shadow-subtle)]'
                : 'border-hairline bg-lilac/70 text-ink hover:border-brand/50 hover:bg-lilac-hover'
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
