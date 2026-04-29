#!/usr/bin/env node
/**
 * Seeds a test user + one blocked_apps row using the same APIs as the mobile app.
 *
 * Prereqs:
 * - `.env` at repo root with SUPABASE_URL and SUPABASE_ANON_KEY or SUPABASE_PUBLISHABLE_KEY
 * - Auth: either disable "Confirm email" for development (Dashboard → Authentication → Providers → Email)
 *   OR confirm the new user in Dashboard → Authentication → Users before re-running
 *
 * Supabase may block `@example.com`; this script uses a `@gmail.com`-shaped address (no mailbox required
 * if email confirmation is off). Avoid re-running in a tight loop (email rate limits).
 *
 * Usage: npm run seed:test-data
 */

import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function loadEnv() {
  const envPath = path.join(root, '.env');
  if (!fs.existsSync(envPath)) {
    throw new Error(`Missing ${envPath}`);
  }
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    let v = t.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    env[t.slice(0, i).trim()] = v;
  }
  const url = (env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = (env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY || '').trim();
  if (!url || !key) throw new Error('SUPABASE_URL and a public key required in .env');
  return {url, key};
}

function jwtSub(accessToken) {
  const payload = accessToken.split('.')[1];
  const pad = '='.repeat((4 - (payload.length % 4)) % 4);
  const b64 = payload.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return JSON.parse(Buffer.from(b64, 'base64').toString('utf8')).sub;
}

async function main() {
  const {url, key} = loadEnv();
  const headers = {apikey: key, 'Content-Type': 'application/json'};
  const stamp = Date.now();
  const email = `social_limit_seed_${stamp}@gmail.com`;
  const password = process.env.SEED_TEST_PASSWORD || 'Seed-test-pass-9xYz!';

  console.log('1) Sign up (creates auth user + profiles via trigger)…');
  const signUpRes = await fetch(`${url}/auth/v1/signup`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email,
      password,
      data: {display_name: 'Seed Test User'},
    }),
  });
  const signUpJson = await signUpRes.json().catch(() => ({}));
  if (!signUpRes.ok && signUpJson.msg !== 'User already registered') {
    console.error('SignUp failed:', signUpRes.status, signUpJson);
    process.exit(1);
  }

  let accessToken = signUpJson.session?.access_token;
  let userId = signUpJson.session?.user?.id ?? signUpJson.user?.id;

  if (!accessToken) {
    console.log('2) No session on sign-up; signing in with password…');
    const tokenRes = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers,
      body: JSON.stringify({email, password}),
    });
    const tokenJson = await tokenRes.json();
    if (!tokenRes.ok) {
      console.error('Sign-in failed:', tokenRes.status, tokenJson);
      if (tokenJson.msg === 'Email not confirmed') {
        console.error('\n→ Turn off “Confirm email” for dev, or confirm this user in the dashboard, then run again.');
      }
      if (tokenJson.msg?.includes('rate')) {
        console.error('\n→ Wait a few minutes (email rate limit), then run again with a new email or confirm the user.');
      }
      process.exit(2);
    }
    accessToken = tokenJson.access_token;
    userId = tokenJson.user?.id ?? jwtSub(accessToken);
  }

  const authHeaders = {
    ...headers,
    Authorization: `Bearer ${accessToken}`,
    Prefer: 'return=representation',
  };

  console.log('3) Verify profile (RLS)… user_id:', userId);
  const profRes = await fetch(`${url}/rest/v1/profiles?id=eq.${userId}&select=id,email`, {
    headers: authHeaders,
  });
  const profiles = await profRes.json();
  if (!profRes.ok) {
    console.error('profiles GET:', profRes.status, profiles);
    process.exit(3);
  }
  console.log('   profiles rows:', profiles.length);

  console.log('4) Insert blocked_apps test row…');
  const row = {
    user_id: userId,
    device_id: `seed-device-${stamp}`,
    platform: 'ios',
    app_identifier: 'com.seed.test',
    app_display_name: 'Seed Test App',
    app_icon_url: null,
  };
  const insRes = await fetch(`${url}/rest/v1/blocked_apps`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(row),
  });
  const insText = await insRes.text();
  if (!insRes.ok) {
    console.error('Insert failed:', insRes.status, insText);
    process.exit(4);
  }
  console.log('   inserted:', insText.slice(0, 200));

  console.log('\nDone. Check Table Editor: profiles + blocked_apps.');
  console.log('Login used:', email, '(save password if you want to sign in from the app)');
}

main().catch(e => {
  console.error(e);
  process.exit(99);
});
