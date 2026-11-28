import type { NextRequest } from 'next/server';
import { updateSupabaseSession } from '@/lib/supabase/middleware';

export async function proxy(request: NextRequest) {
  return updateSupabaseSession(request);
}

export const config = {
  matcher: [
    '/account/:path*',
    '/checkout/:path*',
    '/store/:path*',
    '/auth/:path*',
  ],
};
