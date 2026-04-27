export type Platform = 'ios' | 'android';

/**
 * 700 is included for the frontend demo; the Supabase migration CHECK constraint
 * will need updating before 700 is a valid production value.
 */
export type GoalPreset = 200 | 700 | 2000 | 5000 | 7000 | 10000;

export const GOAL_PRESETS: GoalPreset[] = [200, 700, 2000, 5000, 7000, 10000];

export interface UserProfile {
  id: string;
  email: string;
  display_name: string | null;
  daily_step_goal: GoalPreset;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface BlockedApp {
  id: string;
  device_id: string;
  user_id: string;
  platform: Platform;
  /** Android: package name. iOS: opaque FamilyControls token (base64) or placeholder. */
  app_identifier: string;
  app_display_name: string;
  app_icon_url: string | null;
  created_at: string;
}

export interface DeviceRecord {
  id: string;
  user_id: string;
  platform: Platform;
  push_token: string | null;
  created_at: string;
  updated_at: string;
}

export type LockState = 'LOCKED' | 'UNLOCKED';

export interface DailyProgress {
  steps_today: number;
  goal: number;
  percentage: number;
  lock_state: LockState;
  date: string;
}

export type RootStackParamList = {
  Welcome: undefined;
  SignIn: undefined;
  SignUp: undefined;
  GoalSetup: undefined;
  AppSelection: {mode?: 'setup' | 'edit'} | undefined;
  Permissions: undefined;
  MainTabs: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Activity: undefined;
  Add: undefined;
  Snooze: undefined;
  Settings: undefined;
};
