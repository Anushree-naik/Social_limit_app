-- Allow 700-step preset (matches app GOAL_PRESETS / GoalSetupScreen)
alter table public.profiles
  drop constraint if exists profiles_daily_step_goal_check;

alter table public.profiles
  add constraint profiles_daily_step_goal_check
  check (daily_step_goal in (200, 700, 2000, 5000, 7000, 10000));
