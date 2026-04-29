import React, {useEffect} from 'react';
import {AppNavigator} from './src/navigation/AppNavigator';
import {configurePushNotifications} from './src/services/notifications';
import {pingSupabase} from './src/services/supabase';
import {initAuthSync} from './src/services/authSession';

export default function App() {
  useEffect(() => {
    return initAuthSync();
  }, []);

  useEffect(() => {
    configurePushNotifications();
  }, []);

  useEffect(() => {
    if (__DEV__) {
      pingSupabase().then(result => {
        if (result.ok) {
          console.log('[SocialLimit] Supabase:', result.message);
        } else {
          console.warn('[SocialLimit] Supabase ping:', result.message);
        }
      });
    }
  }, []);

  return <AppNavigator />;
}
