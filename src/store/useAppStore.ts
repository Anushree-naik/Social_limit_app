import {create} from 'zustand';
import type {UserProfile, BlockedApp, DailyProgress, LockState} from '../types';
import type {Session} from '@supabase/supabase-js';

interface AppState {
  session: Session | null;
  profile: UserProfile | null;
  deviceId: string | null;
  blockedApps: BlockedApp[];
  progress: DailyProgress | null;
  lockState: LockState;
  /** True once the user has completed onboarding (setup complete flag). */
  setupComplete: boolean;
  /** False until first Supabase getSession + sync (skipped in demo mode). */
  authHydrated: boolean;

  setSession: (session: Session | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setDeviceId: (id: string) => void;
  setBlockedApps: (apps: BlockedApp[]) => void;
  setProgress: (progress: DailyProgress) => void;
  setLockState: (state: LockState) => void;
  setSetupComplete: (v: boolean) => void;
  setAuthHydrated: (v: boolean) => void;
  reset: () => void;
}

const initialState = {
  session: null,
  profile: null,
  deviceId: null,
  blockedApps: [],
  progress: null,
  lockState: 'LOCKED' as LockState,
  setupComplete: false,
  authHydrated: false,
};

export const useAppStore = create<AppState>(set => ({
  ...initialState,

  setSession: session => set({session}),
  setProfile: profile => set({profile}),
  setDeviceId: deviceId => set({deviceId}),
  setBlockedApps: blockedApps => set({blockedApps}),
  setProgress: progress =>
    set({
      progress,
      lockState: progress.steps_today >= progress.goal ? 'UNLOCKED' : 'LOCKED',
    }),
  setLockState: lockState => set({lockState}),
  setSetupComplete: setupComplete => set({setupComplete}),
  setAuthHydrated: authHydrated => set({authHydrated}),
  reset: () =>
    set({
      ...initialState,
      authHydrated: true,
    }),
}));
