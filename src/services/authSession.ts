import type {Session} from '@supabase/supabase-js';
import {supabase} from './supabase';
import {getProfile} from './auth';
import {getBlockedApps} from './blockedApps';
import {getOrCreateDeviceId} from './deviceId';
import {getOnboardingComplete} from './onboardingStorage';
import {useAppStore} from '../store/useAppStore';
import {FRONTEND_DEMO_MODE} from '../mock/data';

/**
 * Pushes Supabase session into Zustand (profile, device id, blocked apps, setup flag).
 * Call after sign-in/up and from auth subscription. Passing null clears user state.
 */
export async function syncSessionToStore(session: Session | null): Promise<void> {
  if (FRONTEND_DEMO_MODE) {
    return;
  }
  const store = useAppStore.getState();
  if (!session?.user) {
    store.reset();
    return;
  }
  try {
    const deviceId = await getOrCreateDeviceId();
    const [profile, blockedApps] = await Promise.all([
      getProfile(session.user.id),
      getBlockedApps(session.user.id, deviceId).catch(() => []),
    ]);
    const onboardingDone = await getOnboardingComplete(session.user.id);
    store.setSession(session);
    store.setDeviceId(deviceId);
    store.setProfile(profile);
    store.setBlockedApps(blockedApps);
    store.setSetupComplete(onboardingDone);
  } catch (e) {
    console.warn('[SocialLimit] syncSessionToStore', e);
    store.setSession(session);
  }
}

export function initAuthSync(): () => void {
  if (FRONTEND_DEMO_MODE) {
    useAppStore.getState().setAuthHydrated(true);
    return () => {};
  }

  let cancelled = false;
  const {
    data: {subscription},
  } = supabase.auth.onAuthStateChange((_event, session) => {
    if (!cancelled) {
      syncSessionToStore(session);
    }
  });

  supabase.auth
    .getSession()
    .then(({data: {session}}) => {
      if (!cancelled) {
        return syncSessionToStore(session);
      }
    })
    .finally(() => {
      if (!cancelled) {
        useAppStore.getState().setAuthHydrated(true);
      }
    });

  return () => {
    cancelled = true;
    subscription.unsubscribe();
  };
}
