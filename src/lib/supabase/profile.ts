import type { User } from '@supabase/supabase-js';
import { getDb, isDatabaseConfigured } from '@/db';
import { profiles } from '@/db/schema';

export async function syncUserProfile(user: User) {
  if (!isDatabaseConfigured() || !user.email) return;
  const db = getDb();
  const fullName =
    (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === 'string' && user.user_metadata.name) ||
    null;
  const avatarUrl =
    (typeof user.user_metadata?.avatar_url === 'string' && user.user_metadata.avatar_url) ||
    null;

  await db
    .insert(profiles)
    .values({
      id: user.id,
      email: user.email,
      fullName,
      avatarUrl,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: profiles.id,
      set: {
        email: user.email,
        fullName,
        avatarUrl,
        updatedAt: new Date(),
      },
    });
}
