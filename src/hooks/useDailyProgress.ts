import {useEffect, useRef, useCallback} from 'react';
import {AppState} from 'react-native';
import {getStepsToday, todayDateString} from '../services/steps';
import {applyRestrictions, removeRestrictions} from '../services/enforcement';
import {notifyGoalReached} from '../services/notifications';
import {useAppStore} from '../store/useAppStore';

const POLL_INTERVAL_MS = 60_000; // re-check steps every 60 seconds

export function useDailyProgress() {
  const {profile, blockedApps, progress, lockState, setProgress} = useAppStore();
  const prevLockState = useRef(lockState);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const check = useCallback(async () => {
    if (!profile) return;
    const goal = profile.daily_step_goal;
    const steps = await getStepsToday();
    const date = todayDateString();
    const percentage = Math.min(100, Math.round((steps / goal) * 100));
    const newLockState = steps >= goal ? 'UNLOCKED' : 'LOCKED';

    setProgress({steps_today: steps, goal, percentage, lock_state: newLockState, date});

    if (newLockState === 'UNLOCKED') {
      await removeRestrictions(blockedApps);
      if (prevLockState.current === 'LOCKED') {
        notifyGoalReached();
      }
    } else {
      await applyRestrictions(blockedApps);
    }
    prevLockState.current = newLockState;
  }, [profile, blockedApps, setProgress]);

  useEffect(() => {
    check();
    timer.current = setInterval(check, POLL_INTERVAL_MS);

    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') check();
    });

    return () => {
      if (timer.current) clearInterval(timer.current);
      sub.remove();
    };
  }, [check]);

  // Reset lock at local midnight
  useEffect(() => {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();

    const rolloverTimer = setTimeout(() => {
      check();
    }, msUntilMidnight);

    return () => clearTimeout(rolloverTimer);
  }, [progress?.date, check]);

  return {progress, lockState};
}
