import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'BezZakładów',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleMotivationNotifications(
  userName: string,
  days: number
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Poranna motywacja — 9:00
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `☀️ Dzień dobry, ${userName}!`,
      body: `Dzień ${days} bez zakładów. Każdy nowy dzień to siła! 💪`,
      data: { screen: 'home' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 9,
      minute: 0,
    },
  });

  // Wieczorne meldowanie — 20:00
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📓 Jak minął dzień?',
      body: 'Zapisz swoje myśli. Każdy zapisany dzień to krok naprzód.',
      data: { screen: 'journal' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 20,
      minute: 0,
    },
  });
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
