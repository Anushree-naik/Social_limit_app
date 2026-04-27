/**
 * Step-count abstraction layer.
 * On iOS:  reads from HealthKit via react-native-health.
 * On Android: reads from Health Connect (via native module stub — see android/StepsModule).
 * Both return the total steps for the current local calendar day.
 */
import {Platform} from 'react-native';
import {startOfDay, endOfDay, format} from 'date-fns';

// HealthKit types (iOS only)
let AppleHealthKit: any = null;
if (Platform.OS === 'ios') {
  try {
    AppleHealthKit = require('react-native-health').default;
  } catch {
    // will be null in simulators without HealthKit
  }
}

function todayRange() {
  const now = new Date();
  return {
    startDate: startOfDay(now).toISOString(),
    endDate: endOfDay(now).toISOString(),
  };
}

export async function requestStepPermissions(): Promise<boolean> {
  if (Platform.OS === 'ios') {
    return new Promise(resolve => {
      if (!AppleHealthKit) {
        resolve(false);
        return;
      }
      const permissions = {
        permissions: {
          read: [AppleHealthKit.Constants.Permissions.StepCount],
          write: [],
        },
      };
      AppleHealthKit.initHealthKit(permissions, (err: any) => {
        resolve(!err);
      });
    });
  }

  // Android: Health Connect permission request via native module
  try {
    const {StepsModule} = require('../native/StepsModule');
    return await StepsModule.requestPermissions();
  } catch {
    return false;
  }
}

export async function getStepsToday(): Promise<number> {
  if (Platform.OS === 'ios') {
    return new Promise((resolve, reject) => {
      if (!AppleHealthKit) {
        resolve(0);
        return;
      }
      const {startDate, endDate} = todayRange();
      AppleHealthKit.getStepCount(
        {startDate, endDate},
        (err: any, result: {value: number}) => {
          if (err) reject(err);
          else resolve(result?.value ?? 0);
        },
      );
    });
  }

  // Android: delegate to native Health Connect bridge
  try {
    const {StepsModule} = require('../native/StepsModule');
    return await StepsModule.getStepsToday();
  } catch {
    return 0;
  }
}

export function todayDateString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}
