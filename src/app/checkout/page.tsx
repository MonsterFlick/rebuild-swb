import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { EyebrowPill } from '@/components/studio/EyebrowPill';
import { SplitHeadline } from '@/components/studio/SplitHeadline';
import { CheckoutClient } from '@/components/store/CheckoutClient';
import { getAuthenticatedUser } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Complete your SoWeBuild Store purchase securely via Razorpay.',
};

export default async function CheckoutPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect('/auth/signin?callbackUrl=/checkout');
  }

  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-2xl px-5 sm:px-6">
        <EyebrowPill>SECURE RAZORPAY CHECKOUT</EyebrowPill>
        <SplitHeadline
          as="h1"
          size="compact"
          line1="Complete your"
          line2="studio release order."
          className="mt-4 mb-8"
        />

        <CheckoutClient userEmail={user.email || ''} />
      </div>
    </section>
  );
}
