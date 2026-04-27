import React, {useEffect} from 'react';
import {AppNavigator} from './src/navigation/AppNavigator';
import {configurePushNotifications} from './src/services/notifications';

export default function App() {
  useEffect(() => {
    configurePushNotifications();
  }, []);

  return <AppNavigator />;
}
