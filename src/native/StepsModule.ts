/**
 * Android Health Connect bridge stub.
 * The real implementation lives in android/app/src/main/java/.../StepsModule.kt
 * This file provides the TypeScript interface so JS code can call it.
 */
import {NativeModules} from 'react-native';

export interface IStepsModule {
  requestPermissions(): Promise<boolean>;
  getStepsToday(): Promise<number>;
}

export const StepsModule: IStepsModule = NativeModules.StepsModule ?? {
  requestPermissions: async () => false,
  getStepsToday: async () => 0,
};
