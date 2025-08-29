import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function askNotificationPermission() {
  const settings = await Notifications.getPermissionsAsync();
  // On iOS, 'provisional' means allowed silently
  if (settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return true;
  }
  const req = await Notifications.requestPermissionsAsync();
  return req.granted || req.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

// Display notifications when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function scheduleDailyReminderLocal(timeHHMM: string, title: string, body?: string) {
  const [hour, minute] = timeHHMM.split(':').map(x => parseInt(x, 10));
  return Notifications.scheduleNotificationAsync({
    content: { title, body: body ?? 'Gentle nudge to keep your streak alive!' },
    trigger: Platform.select({
      ios: { hour, minute, repeats: true },
      android: { hour, minute, repeats: true },
      default: { hour, minute, repeats: true }
    }),
  });
}

export async function cancelNotification(id: string) {
  try { await Notifications.cancelScheduledNotificationAsync(id); } catch {}
}
