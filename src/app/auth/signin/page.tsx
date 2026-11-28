import type { Metadata } from 'next';
import { SignInForm } from '@/components/auth/SignInForm';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { isSupabaseConfigured } from '@/env';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Access your SoWeBuild Store library, free downloads, and purchase history.',
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl?.startsWith('/') ? params.callbackUrl : '/account';

  return (
    <section className="relative py-20 lg:py-28">
      <div className="mx-auto max-w-md px-5 sm:px-6">
        <div className="mb-8 flex flex-col items-center text-center">
          <EyebrowPill>SOWEBUILD ACCOUNT</EyebrowPill>
          <SplitHeadline
            as="h1"
            size="compact"
            align="center"
            line1="Access your"
            line2="studio library."
            className="mt-4"
          />
          <p className="mt-3 text-sm text-charcoal">
            Sign in to claim free releases, download builds, and track orders.
          </p>
        </div>

        <SignInForm
          callbackUrl={callbackUrl}
          initialError={params.error}
          supabaseReady={isSupabaseConfigured()}
        />
      </div>
    </section>
  );
}
