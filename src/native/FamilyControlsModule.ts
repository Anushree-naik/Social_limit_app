/**
 * iOS FamilyControls / ManagedSettings bridge stub.
 * The real implementation lives in ios/SocialLimit/FamilyControlsModule.swift
 * This file provides the TypeScript interface so JS code can call it.
 */
import {NativeModules} from 'react-native';

export interface IFamilyControlsModule {
  /** Returns true if the user has authorized Family Controls. */
  hasAuthorization(): Promise<boolean>;
  /** Triggers the AuthorizationCenter.shared.requestAuthorization() flow. */
  requestAuthorization(): Promise<boolean>;
  /** Open the FamilyActivityPicker to let the user select apps. Returns opaque tokens as base64. */
  presentPicker(): Promise<string[]>;
  /** Apply ManagedSettings shields to the given opaque token strings. */
  applyShields(tokens: string[]): Promise<void>;
  /** Remove all active shields. */
  clearShields(): Promise<void>;
}

export const FamilyControlsModule: IFamilyControlsModule =
  NativeModules.FamilyControlsModule ?? {
    hasAuthorization: async () => false,
    requestAuthorization: async () => false,
    presentPicker: async () => [],
    applyShields: async () => {},
    clearShields: async () => {},
  };
