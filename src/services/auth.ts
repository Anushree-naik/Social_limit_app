import {supabase} from './supabase';
import type {UserProfile, GoalPreset} from '../types';

export async function signUp(email: string, password: string, displayName: string) {
  const {data, error} = await supabase.auth.signUp({
    email,
    password,
    options: {data: {display_name: displayName}},
  });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const {data, error} = await supabase.auth.signInWithPassword({email, password});
  if (error) throw error;
  return data;
}

export async function signOut() {
  const {error} = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const {data, error} = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const {data, error} = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function upsertProfile(
  userId: string,
  updates: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>,
): Promise<UserProfile> {
  const {data, error} = await supabase
    .from('profiles')
    .upsert({id: userId, ...updates, updated_at: new Date().toISOString()})
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateStepGoal(userId: string, goal: GoalPreset): Promise<void> {
  const {error} = await supabase
    .from('profiles')
    .update({daily_step_goal: goal, updated_at: new Date().toISOString()})
    .eq('id', userId);
  if (error) throw error;
}
