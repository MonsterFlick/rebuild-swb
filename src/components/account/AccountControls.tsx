'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { StudioButton } from '@/components/studio/StudioButton';
import { CheckIcon, CopyIcon } from '@/components/icons';

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const handleSignOut = async () => {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push('/');
    router.refresh();
  };

  return (
    <StudioButton type="button" variant="outline" size="sm" disabled={loading} onClick={handleSignOut}>
      {loading ? 'Signing out...' : 'Sign Out'}
    </StudioButton>
  );
}

export function CopyChecksumChip({ checksum }: { checksum: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(checksum);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-cursor="interactive"
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline bg-alabaster px-2.5 py-1 font-mono text-[10px] font-semibold text-charcoal hover:border-brand/50"
    >
      {copied ? (
        <>
          <CheckIcon size={14} className="text-[var(--swb-mint)]" />
          SHA-256 Copied
        </>
      ) : (
        <>
          <CopyIcon size={14} className="text-brand-deep" />
          SHA-256 {checksum.slice(0, 8)}...
        </>
      )}
    </button>
  );
}
