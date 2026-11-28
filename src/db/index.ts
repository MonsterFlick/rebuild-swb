import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { getServerEnv } from '@/env';

export type Database = PostgresJsDatabase<typeof schema>;

/**
 * Workers-safe Drizzle client factory using Supabase Transaction Pooler (`prepare: false`).
 * In Cloudflare Workers isolates, creating a lightweight pooled connection per request context
 * (max: 1, idle_timeout: 5) avoids stale cross-isolate socket errors.
 */
export function getDb(): Database {
  const { DATABASE_URL } = getServerEnv();
  if (!DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured. Add it to .env.local or Cloudflare secrets.');
  }

  const client = postgres(DATABASE_URL, {
    prepare: false,
    max: 1,
    idle_timeout: 5,
    connect_timeout: 10,
  });

  return drizzle(client, { schema });
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getServerEnv().DATABASE_URL);
}
