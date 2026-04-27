/**
 * Android Accessibility-based app blocker bridge stub.
 * The real implementation lives in android/app/src/main/java/.../BlockerModule.kt
 * This file provides the TypeScript interface so JS code can call it.
 */
import {NativeModules} from 'react-native';

export interface IBlockerModule {
  /** Returns true if Accessibility Service permission is granted. */
  hasAccessibilityPermission(): Promise<boolean>;
  /** Opens Android Accessibility Settings so the user can enable the service. */
  openAccessibilitySettings(): Promise<boolean>;
  /** Start blocking the given list of package names. */
  blockPackages(packageNames: string[]): Promise<void>;
  /** Remove all blocking rules. */
  unblockAll(): Promise<void>;
}

export const BlockerModule: IBlockerModule = NativeModules.BlockerModule ?? {
  hasAccessibilityPermission: async () => false,
  openAccessibilitySettings: async () => false,
  blockPackages: async () => {},
  unblockAll: async () => {},
};
