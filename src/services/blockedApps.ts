import {Platform} from 'react-native';
import {supabase} from './supabase';
import type {BlockedApp} from '../types';

const MAX_BLOCKED_APPS = 50;

export async function getBlockedApps(userId: string, deviceId: string): Promise<BlockedApp[]> {
  const {data, error} = await supabase
    .from('blocked_apps')
    .select('*')
    .eq('user_id', userId)
    .eq('device_id', deviceId)
    .order('created_at', {ascending: true});
  if (error) throw error;
  return data ?? [];
}

export async function addBlockedApp(
  userId: string,
  deviceId: string,
  appIdentifier: string,
  appDisplayName: string,
  appIconUrl?: string,
): Promise<BlockedApp> {
  const {data: existing} = await supabase
    .from('blocked_apps')
    .select('id')
    .eq('user_id', userId)
    .eq('device_id', deviceId);

  if ((existing?.length ?? 0) >= MAX_BLOCKED_APPS) {
    throw new Error(`You can block a maximum of ${MAX_BLOCKED_APPS} apps.`);
  }

  const {data, error} = await supabase
    .from('blocked_apps')
    .insert({
      user_id: userId,
      device_id: deviceId,
      platform: Platform.OS,
      app_identifier: appIdentifier,
      app_display_name: appDisplayName,
      app_icon_url: appIconUrl ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function removeBlockedApp(id: string): Promise<void> {
  const {error} = await supabase.from('blocked_apps').delete().eq('id', id);
  if (error) throw error;
}

export async function replaceBlockedApps(
  userId: string,
  deviceId: string,
  apps: Array<{appIdentifier: string; appDisplayName: string; appIconUrl?: string}>,
): Promise<void> {
  if (apps.length > MAX_BLOCKED_APPS) {
    throw new Error(`You can block a maximum of ${MAX_BLOCKED_APPS} apps.`);
  }
  // Delete all existing for this device then insert fresh batch
  const {error: delError} = await supabase
    .from('blocked_apps')
    .delete()
    .eq('user_id', userId)
    .eq('device_id', deviceId);
  if (delError) throw delError;

  if (apps.length === 0) return;

  const rows = apps.map(a => ({
    user_id: userId,
    device_id: deviceId,
    platform: Platform.OS as 'ios' | 'android',
    app_identifier: a.appIdentifier,
    app_display_name: a.appDisplayName,
    app_icon_url: a.appIconUrl ?? null,
  }));

  const {error} = await supabase.from('blocked_apps').insert(rows);
  if (error) throw error;
}
