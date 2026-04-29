import type {UserProfile, BlockedApp, DailyProgress, GoalPreset} from '../types';
import {isSupabaseConfigured} from '../services/supabase';

/** Mock shortcuts when `.env` is missing or still has placeholders. */
export const FRONTEND_DEMO_MODE = !isSupabaseConfigured();

export const MOCK_USER: UserProfile = {
  id: 'mock-user-001',
  email: 'anna@example.com',
  display_name: 'Anna',
  daily_step_goal: 700 as GoalPreset,
  timezone: 'America/Los_Angeles',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const MOCK_WEEKLY_STEPS: {day: string; steps: number}[] = [
  {day: 'Sun', steps: 1200},
  {day: 'Mon', steps: 2800},
  {day: 'Tue', steps: 3100},
  {day: 'Wed', steps: 5400},
  {day: 'Thu', steps: 3183},
  {day: 'Fri', steps: 0},
  {day: 'Sat', steps: 0},
];

export const MOCK_TODAY_INDEX = 4; // Thursday

export const MOCK_TODAY_STEPS = 3183;
export const MOCK_WEEKLY_TOTAL_STEPS = 34695;
export const MOCK_SCREEN_TIME_SAVED_HRS = 36;
export const MOCK_STREAK_DAYS = 5;
export const MOCK_BEST_DAY_STEPS = 5400;
export const MOCK_AVG_STEPS = 3957;

export const MOCK_PROGRESS: DailyProgress = {
  steps_today: MOCK_TODAY_STEPS,
  goal: 700,
  percentage: 100,
  lock_state: 'UNLOCKED',
  date: new Date().toISOString().slice(0, 10),
};

export const MOCK_BLOCKED_APPS: BlockedApp[] = [
  {
    id: '1',
    device_id: 'mock-device',
    user_id: 'mock-user-001',
    platform: 'ios',
    app_identifier: 'token-instagram',
    app_display_name: 'Instagram',
    app_icon_url: null,
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    device_id: 'mock-device',
    user_id: 'mock-user-001',
    platform: 'ios',
    app_identifier: 'token-tiktok',
    app_display_name: 'TikTok',
    app_icon_url: null,
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    device_id: 'mock-device',
    user_id: 'mock-user-001',
    platform: 'ios',
    app_identifier: 'token-twitter',
    app_display_name: 'X (Twitter)',
    app_icon_url: null,
    created_at: new Date().toISOString(),
  },
  {
    id: '4',
    device_id: 'mock-device',
    user_id: 'mock-user-001',
    platform: 'ios',
    app_identifier: 'token-youtube',
    app_display_name: 'YouTube',
    app_icon_url: null,
    created_at: new Date().toISOString(),
  },
];
