/**
 * Enforcement service abstraction.
 * iOS:    delegates to FamilyControls native module (ManagedSettings).
 * Android: delegates to the Accessibility-based enforcer native module.
 */
import {Platform} from 'react-native';
import type {BlockedApp} from '../types';

function getIOSEnforcer() {
  try {
    return require('../native/FamilyControlsModule').FamilyControlsModule;
  } catch {
    return null;
  }
}

function getAndroidEnforcer() {
  try {
    return require('../native/BlockerModule').BlockerModule;
  } catch {
    return null;
  }
}

/** Apply restrictions: block all selected apps. */
export async function applyRestrictions(apps: BlockedApp[]): Promise<void> {
  if (Platform.OS === 'ios') {
    const mod = getIOSEnforcer();
    if (!mod) return;
    const tokens = apps.map(a => a.app_identifier);
    await mod.applyShields(tokens);
  } else {
    const mod = getAndroidEnforcer();
    if (!mod) return;
    const packages = apps.map(a => a.app_identifier);
    await mod.blockPackages(packages);
  }
}

/** Remove restrictions: unblock all selected apps. */
export async function removeRestrictions(apps: BlockedApp[]): Promise<void> {
  if (Platform.OS === 'ios') {
    const mod = getIOSEnforcer();
    if (!mod) return;
    await mod.clearShields();
  } else {
    const mod = getAndroidEnforcer();
    if (!mod) return;
    await mod.unblockAll();
  }
}

/** Check whether the enforcement permission is granted. */
export async function hasEnforcementPermission(): Promise<boolean> {
  if (Platform.OS === 'ios') {
    const mod = getIOSEnforcer();
    if (!mod) return false;
    return await mod.hasAuthorization();
  } else {
    const mod = getAndroidEnforcer();
    if (!mod) return false;
    return await mod.hasAccessibilityPermission();
  }
}

/** Prompt the user to grant enforcement permission. */
export async function requestEnforcementPermission(): Promise<boolean> {
  if (Platform.OS === 'ios') {
    const mod = getIOSEnforcer();
    if (!mod) return false;
    return await mod.requestAuthorization();
  } else {
    const mod = getAndroidEnforcer();
    if (!mod) return false;
    return await mod.openAccessibilitySettings();
  }
}
