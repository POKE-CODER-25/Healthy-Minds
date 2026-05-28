import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/config/firebase';
import { getDailyMealLog } from '@/services/dietLogService';
import { getLevelUpEvaluation } from '@/services/levelUpService';
import { getDailyTrackingRecord } from '@/services/trackingService';
import { BodyReport, FitnessPath, FitnessPlan, NotificationSettings } from '@/types/fitness';

const notificationSettingsRef = (uid: string) => doc(db, 'users', uid, 'notificationSettings', 'local');
const notificationChannelId = 'healthy-minds-local';

export function createDefaultNotificationSettings(uid: string): NotificationSettings {
  return {
    uid,
    enabled: true,
    breakfastTime: '08:00',
    lunchTime: '13:00',
    dinnerTime: '20:00',
    workoutReminderTime: '18:00',
    hydrationEnabled: true,
    streakWarningsEnabled: true,
    stepGoalEnabled: true,
    sleepReminderTime: '22:30',
    scheduledNotificationIds: [],
    updatedAtIso: new Date().toISOString(),
  };
}

export async function getNotificationSettings(uid: string): Promise<NotificationSettings> {
  const snapshot = await getDoc(notificationSettingsRef(uid));
  return snapshot.exists() ? (snapshot.data() as NotificationSettings) : createDefaultNotificationSettings(uid);
}

export async function saveNotificationSettings(settings: NotificationSettings) {
  await setDoc(notificationSettingsRef(settings.uid), {
    ...settings,
    updatedAtIso: new Date().toISOString(),
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });

  return getNotificationSettings(settings.uid);
}

export async function refreshLocalNotificationSchedule({
  uid,
  selectedPath,
  bodyReport,
  fitnessPlan,
  settings,
}: {
  uid: string;
  selectedPath: FitnessPath;
  bodyReport: BodyReport;
  fitnessPlan: FitnessPlan | null;
  settings: NotificationSettings;
}) {
  await cancelScheduledIds(settings.scheduledNotificationIds);

  if (!settings.enabled || Platform.OS === 'web') {
    return saveNotificationSettings({ ...settings, scheduledNotificationIds: [] });
  }

  const permissionGranted = await ensureNotificationPermission();

  if (!permissionGranted) {
    return saveNotificationSettings({ ...settings, scheduledNotificationIds: [] });
  }

  const dateKey = getDateKey(0, bodyReport.timezone);
  const [mealLog, trackingRecord, levelUpEvaluation] = await Promise.all([
    getDailyMealLog(uid, dateKey),
    getDailyTrackingRecord(uid, dateKey),
    getLevelUpEvaluation(uid, dateKey),
  ]);
  const scheduledNotificationIds: string[] = [];
  const mealEntries = mealLog?.entries ?? [];
  const mealReminderConfig = [
    { mealType: 'breakfast', time: settings.breakfastTime, title: 'Breakfast check-in' },
    { mealType: 'lunch', time: settings.lunchTime, title: 'Lunch check-in' },
    { mealType: 'dinner', time: settings.dinnerTime, title: 'Dinner check-in' },
  ] as const;

  for (const reminder of mealReminderConfig) {
    const hasMealLogged = mealEntries.some((entry) => entry.mealType === reminder.mealType);

    if (!hasMealLogged) {
      const id = await scheduleDateNotification({
        title: reminder.title,
        body: `No ${reminder.mealType} logged yet. Open Healthy Minds and add it if you ate.`,
        date: nextLocalDateForTime(reminder.time, bodyReport.timezone),
        data: { route: '/diet', type: 'meal-reminder', mealType: reminder.mealType },
      });
      scheduledNotificationIds.push(id);
    }
  }

  if (settings.hydrationEnabled) {
    for (const time of ['10:30', '15:30', '19:00']) {
      const id = await scheduleDateNotification({
        title: 'Hydration reminder',
        body: 'Log water and keep the day steady.',
        date: nextLocalDateForTime(time, bodyReport.timezone),
        data: { route: '/diet', type: 'hydration-reminder' },
      });
      scheduledNotificationIds.push(id);
    }
  }

  const workoutId = await scheduleDateNotification({
    title: 'Workout reminder',
    body: 'Open your Gym plan and complete today’s training block.',
    date: nextLocalDateForTime(settings.workoutReminderTime, bodyReport.timezone),
    data: { route: '/gym', type: 'workout-reminder' },
  });
  scheduledNotificationIds.push(workoutId);

  if (settings.stepGoalEnabled) {
    const stepGoal = fitnessPlan?.stepGoal ?? trackingRecord?.dailyStepGoal ?? 0;
    const currentSteps = trackingRecord?.steps ?? 0;

    if (stepGoal > 0 && currentSteps < Math.round(stepGoal * 0.7)) {
      const id = await scheduleDateNotification({
        title: 'Step goal reminder',
        body: `You are at ${currentSteps}/${stepGoal} steps. A walk can still move the day forward.`,
        date: nextLocalDateForTime('18:30', bodyReport.timezone),
        data: { route: '/tracking', type: 'step-goal-reminder' },
      });
      scheduledNotificationIds.push(id);
    }
  }

  if (settings.streakWarningsEnabled && levelUpEvaluation?.atRisk) {
    const id = await scheduleDateNotification({
      title: 'Streak at risk',
      body: 'Today’s Level Up requirements are not safe yet. Check Diet, steps, and streak status.',
      date: nextLocalDateForTime('20:30', bodyReport.timezone),
      data: { route: '/level-up', type: 'streak-warning' },
    });
    scheduledNotificationIds.push(id);
  }

  const sleepId = await scheduleDateNotification({
    title: 'Sleep reminder',
    body: 'Start winding down so recovery supports tomorrow.',
    date: nextLocalDateForTime(settings.sleepReminderTime, bodyReport.timezone),
    data: { route: '/level-up', type: 'sleep-reminder' },
  });
  scheduledNotificationIds.push(sleepId);

  return saveNotificationSettings({ ...settings, scheduledNotificationIds });
}

export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureNotificationPermission() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(notificationChannelId, {
      name: 'Healthy Minds reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const currentPermission = await Notifications.getPermissionsAsync();

  if (currentPermission.granted) {
    return true;
  }

  const requestedPermission = await Notifications.requestPermissionsAsync();
  return requestedPermission.granted;
}

async function cancelScheduledIds(ids: string[]) {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined)));
}

async function scheduleDateNotification({
  title,
  body,
  date,
  data,
}: {
  title: string;
  body: string;
  date: Date;
  data: Record<string, string>;
}) {
  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: Platform.OS === 'android' ? notificationChannelId : undefined,
    },
  });
}

function nextLocalDateForTime(time: string, timezone?: string) {
  const [hour, minute] = parseTime(time);
  const now = new Date();
  const dateKey = getDateKey(0, timezone);
  let nextDate = zonedDateFromParts(dateKey, hour, minute, timezone);

  if (nextDate <= now) {
    nextDate = zonedDateFromParts(getDateKey(1, timezone), hour, minute, timezone);
  }

  return nextDate;
}

function zonedDateFromParts(dateKey: string, hour: number, minute: number, timezone?: string) {
  if (!timezone) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day, hour, minute, 0, 0);
  }

  const [year, month, day] = dateKey.split('-').map(Number);
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  const offset = getTimezoneOffsetMs(new Date(utcGuess), timezone);
  return new Date(utcGuess - offset);
}

function getTimezoneOffsetMs(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  return asUtc - date.getTime();
}

function parseTime(time: string) {
  const [hourValue, minuteValue] = time.split(':');
  const hour = clamp(Number.parseInt(hourValue, 10), 0, 23);
  const minute = clamp(Number.parseInt(minuteValue, 10), 0, 59);
  return [hour, minute] as const;
}

function clamp(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(max, Math.max(min, value));
}

function getDateKey(daysFromToday: number, timezone?: string) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);

  if (!timezone) {
    return date.toISOString().slice(0, 10);
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${values.year}-${values.month}-${values.day}`;
}
