import {createClient} from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SUPABASE_ANON_KEY, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL} from '@env';

const url = (SUPABASE_URL ?? '').trim();
const publicKey = (SUPABASE_ANON_KEY ?? SUPABASE_PUBLISHABLE_KEY ?? '').trim();

const looksPlaceholder =
  !url ||
  !publicKey ||
  url.includes('YOUR_PROJECT_REF') ||
  publicKey === 'YOUR_ANON_KEY' ||
  publicKey === 'YOUR_PUBLISHABLE_KEY';

if (looksPlaceholder && __DEV__) {
  console.warn(
    '[SocialLimit] Supabase env missing or placeholder. Set SUPABASE_URL and either SUPABASE_ANON_KEY (JWT) or SUPABASE_PUBLISHABLE_KEY from Dashboard → Settings → API.',
  );
}

/** True when `.env` has real URL and a public API key (not placeholders). */
export function isSupabaseConfigured(): boolean {
  return !looksPlaceholder;
}

export const supabase = createClient(
  looksPlaceholder ? 'https://placeholder.supabase.co' : url,
  looksPlaceholder
    ? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.invalid-placeholder'
    : publicKey,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

/**
 * Lightweight reachability check (no DB tables required).
 * Calls Auth metadata endpoint; safe to run once after startup in dev.
 */
export async function pingSupabase(): Promise<{ok: boolean; message: string}> {
  if (looksPlaceholder) {
    return {
      ok: false,
      message:
        'Missing SUPABASE_URL or a public key (SUPABASE_ANON_KEY or SUPABASE_PUBLISHABLE_KEY) in .env',
    };
  }
  try {
    const res = await fetch(`${url.replace(/\/$/, '')}/auth/v1/settings`, {
      headers: {apikey: publicKey},
    });
    if (res.ok) {
      return {ok: true, message: `Connected (${res.status})`};
    }
    return {ok: false, message: `HTTP ${res.status}`};
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {ok: false, message: msg};
  }
}
