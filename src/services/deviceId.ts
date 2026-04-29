import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@social_limit/install_device_id';

function randomUuidV4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Stable id per app install; used as `blocked_apps.device_id`. */
export async function getOrCreateDeviceId(): Promise<string> {
  const existing = await AsyncStorage.getItem(KEY);
  if (existing) {
    return existing;
  }
  const id = randomUuidV4();
  await AsyncStorage.setItem(KEY, id);
  return id;
}
