import PushNotification from 'react-native-push-notification';
import {Platform} from 'react-native';

export function configurePushNotifications() {
  PushNotification.configure({
    onRegister: function (_token) {},
    onNotification: function (_notification) {},
    permissions: {alert: true, badge: true, sound: true},
    popInitialNotification: true,
    requestPermissions: Platform.OS === 'ios',
  });

  PushNotification.createChannel(
    {
      channelId: 'goal-channel',
      channelName: 'Goal Alerts',
      channelDescription: 'Notifications when your step goal is reached',
      soundName: 'default',
      importance: 4,
      vibrate: true,
    },
    () => {},
  );
}

export function notifyGoalReached() {
  PushNotification.localNotification({
    channelId: 'goal-channel',
    title: '🎉 Goal Reached!',
    message: "Congrats! You've hit your step goal. Your selected apps are now available.",
    playSound: true,
    soundName: 'default',
  });
}

export function notifyMorningReminder(goalSteps: number) {
  PushNotification.localNotificationSchedule({
    channelId: 'goal-channel',
    title: 'Daily Step Challenge',
    message: `Walk ${goalSteps.toLocaleString()} steps today to unlock your apps!`,
    date: (() => {
      const d = new Date();
      d.setHours(8, 0, 0, 0);
      if (d <= new Date()) d.setDate(d.getDate() + 1);
      return d;
    })(),
    repeatType: 'day',
  });
}
