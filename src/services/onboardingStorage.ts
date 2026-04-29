import AsyncStorage from '@react-native-async-storage/async-storage';

const key = (userId: string) => `@social_limit/onboarding_done:${userId}`;

export async function getOnboardingComplete(userId: string): Promise<boolean> {
  const v = await AsyncStorage.getItem(key(userId));
  return v === '1';
}

export async function setOnboardingComplete(userId: string): Promise<void> {
  await AsyncStorage.setItem(key(userId), '1');
}
