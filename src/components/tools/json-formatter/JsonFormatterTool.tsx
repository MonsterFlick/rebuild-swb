'use client';

import * as React from 'react';
import { StudioButton } from '@/components/studio/StudioButton';
import { CheckIcon, CopyIcon } from '@/components/icons';

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortKeysDeep((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

const SAMPLE_JSON = `{
  "studio": "SoWeBuild",
  "runtime": "Cloudflare Workers",
  "stack": ["Next.js", "Supabase", "Drizzle", "R2"],
  "fpsBudget": 60
}`;

export function JsonFormatterTool() {
  const [input, setInput] = React.useState(SAMPLE_JSON);
  const [output, setOutput] = React.useState(SAMPLE_JSON);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const transform = (mode: 'pretty2' | 'pretty4' | 'minify' | 'sort') => {
    try {
      const parsed = JSON.parse(input);
      setError(null);
      if (mode === 'minify') {
        setOutput(JSON.stringify(parsed));
      } else if (mode === 'pretty4') {
        setOutput(JSON.stringify(parsed, null, 4));
      } else if (mode === 'sort') {
        setOutput(JSON.stringify(sortKeysDeep(parsed), null, 2));
      } else {
        setOutput(JSON.stringify(parsed, null, 2));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON payload');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-2">
          <StudioButton type="button" variant="ink" size="sm" onClick={() => transform('pretty2')}>
            Format (2 spaces)
          </StudioButton>
          <StudioButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => transform('pretty4')}
          >
            Format (4 spaces)
          </StudioButton>
          <StudioButton type="button" variant="outline" size="sm" onClick={() => transform('sort')}>
            Sort Keys
          </StudioButton>
          <StudioButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => transform('minify')}
          >
            Minify
          </StudioButton>
        </div>

        <StudioButton type="button" variant="outline" size="sm" onClick={handleCopy}>
          {copied ? (
            <>
              <CheckIcon size={14} className="text-[var(--swb-mint)]" />
              Copied
            </>
          ) : (
            <>
              <CopyIcon size={14} />
              Copy Output
            </>
          )}
        </StudioButton>
      </div>

      {error && (
        <div className="rounded-[12px] border border-[#FECACA] bg-[var(--swb-danger-bg)] px-4 py-2.5 font-mono text-xs text-[var(--swb-danger)]">
          Syntax Error: {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <span className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
            Input JSON
          </span>
          <textarea
            data-cursor="native"
            rows={14}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-[14px] border border-hairline-dark bg-ink p-4 font-mono text-xs leading-relaxed text-alabaster outline-none focus:border-brand-soft"
          />
        </div>
        <div>
          <span className="mb-1.5 block font-mono text-[11px] font-bold text-charcoal uppercase">
            Formatted Output
          </span>
          <textarea
            data-cursor="native"
            rows={14}
            readOnly
            spellCheck={false}
            value={output}
            className="w-full rounded-[14px] border border-hairline-dark bg-ink-elevated p-4 font-mono text-xs leading-relaxed text-[#CEB5FD] outline-none"
          />
        </div>
      </div>
    </div>
  );
}
