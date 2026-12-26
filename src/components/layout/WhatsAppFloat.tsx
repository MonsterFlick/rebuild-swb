'use client';

import * as React from 'react';
import { WhatsAppIcon } from '@/components/icons';
import { pushDataLayerEvent } from '@/lib/analytics';
import { BRAND } from '@/lib/brand';

export function WhatsAppFloat() {
  return (
    <a
      href={BRAND.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      title={`Chat on WhatsApp (${BRAND.whatsappDisplay}) (opens in a new tab)`}
      aria-label={`Chat on WhatsApp (${BRAND.whatsappDisplay}) (opens in a new tab)`}
      data-cursor="interactive"
      onClick={() => pushDataLayerEvent('whatsapp_click', { source: 'floating_button' })}
      className="group fixed bottom-[84px] left-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--swb-mint-border)] bg-[var(--swb-mint)] text-pure shadow-[var(--shadow-card)] transition-transform duration-150 ease-out hover:-translate-y-0.5 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--swb-mint)] sm:bottom-5 sm:left-5"
    >
      <WhatsAppIcon size={24} className="transition-transform duration-150 group-hover:scale-105" />
      <span className="pointer-events-none absolute left-14 hidden rounded-full border border-hairline bg-ink px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.06em] whitespace-nowrap text-alabaster uppercase shadow-[var(--shadow-card)] sm:group-hover:inline-block">
        WhatsApp
      </span>
    </a>
  );
}
