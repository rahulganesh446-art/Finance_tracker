import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const REMINDER_ID = "mymoney_daily_reminder";

async function hasPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const existing = await Notifications.getPermissionsAsync();
    if ((existing as any).status === "granted") return true;
    const result = await Notifications.requestPermissionsAsync();
    return (result as any).status === "granted";
  } catch {
    return false;
  }
}

export async function scheduleDailyReminder(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await cancelDailyReminder();
    const granted = await hasPermission();
    if (!granted) return;
    await Notifications.scheduleNotificationAsync({
      identifier: REMINDER_ID,
      content: {
        title: "MyMoney",
        body: "Don't forget to log today's expenses!",
        sound: false,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 21,
        minute: 0,
      },
    });
  } catch {
  }
}

export async function cancelDailyReminder(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
  } catch {
  }
}
