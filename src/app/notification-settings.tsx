import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import {
  createDefaultNotificationSettings,
  getNotificationSettings,
  refreshLocalNotificationSchedule,
  saveNotificationSettings,
} from '@/services/notificationService';
import { NotificationSettings } from '@/types/fitness';

export default function NotificationSettingsScreen() {
  const { user, profile, fitnessPlan, loading } = useAuthSession();
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [screenLoading, setScreenLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      if (!user) {
        setScreenLoading(false);
        return;
      }

      const nextSettings = await getNotificationSettings(user.uid);

      if (active) {
        setSettings(nextSettings);
        setScreenLoading(false);
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, [user]);

  if (loading || screenLoading) {
    return (
      <AppShell scroll={false} style={styles.loading}>
        <ActivityIndicator color={Colors.light.primary} />
      </AppShell>
    );
  }

  if (!user) {
    return <Redirect href="/welcome" />;
  }

  if (!profile?.selectedPath) {
    return <Redirect href="/path-selection" />;
  }

  if (!profile.bodyReport) {
    return <Redirect href="/body-report" />;
  }

  const activeUser = user;
  const activeProfile = profile;
  const activeSelectedPath = activeProfile.selectedPath!;
  const activeBodyReport = activeProfile.bodyReport!;
  const currentSettings = settings ?? createDefaultNotificationSettings(user.uid);

  function updateTime(key: keyof Pick<NotificationSettings, 'breakfastTime' | 'lunchTime' | 'dinnerTime' | 'workoutReminderTime' | 'sleepReminderTime'>, value: string) {
    setSettings((current) => ({ ...(current ?? currentSettings), [key]: value }));
  }

  function toggle(key: keyof Pick<NotificationSettings, 'enabled' | 'hydrationEnabled' | 'streakWarningsEnabled' | 'stepGoalEnabled'>) {
    setSettings((current) => {
      const base = current ?? currentSettings;
      return { ...base, [key]: !base[key] };
    });
  }

  async function saveAndSchedule() {
    setSaving(true);
    setMessage('');

    try {
      const savedSettings = await saveNotificationSettings(currentSettings);
      const scheduledSettings = await refreshLocalNotificationSchedule({
        uid: activeUser.uid,
        selectedPath: activeSelectedPath,
        bodyReport: activeBodyReport,
        fitnessPlan,
        settings: savedSettings,
      });
      setSettings(scheduledSettings);
      setMessage(`Scheduled ${scheduledSettings.scheduledNotificationIds.length} local reminders.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <View style={styles.hero}>
        <Pressable onPress={() => router.push('/settings')} style={styles.backButton}>
          <Text style={styles.backText}>Settings</Text>
        </Pressable>
        <Text style={styles.eyebrow}>Local notifications</Text>
        <Text style={styles.title}>Reminder schedule</Text>
        <Text style={styles.subtitle}>
          Local notifications only. No push server is configured. Times use your body report timezone:
          {' '}
          {profile.bodyReport.timezone ?? 'missing'}.
        </Text>
      </View>

      <InfoCard
        title="Smart reminder behavior"
        subtitle="Meal reminders are scheduled only when that meal is not logged at scheduling time. Step and streak reminders use stored Tracking and Level Up records."
      />
      <InfoCard
        title="General fitness estimate disclaimer"
        subtitle="These are general fitness estimates, not medical advice."
      />

      <View style={[styles.formCard, Shadow.card]}>
        <SectionHeader title="Reminder times" hint="24-hour format" />
        <ToggleRow label="Enable reminders" value={currentSettings.enabled} onPress={() => toggle('enabled')} />
        <TimeField label="Breakfast time" value={currentSettings.breakfastTime} onChangeText={(value) => updateTime('breakfastTime', value)} />
        <TimeField label="Lunch time" value={currentSettings.lunchTime} onChangeText={(value) => updateTime('lunchTime', value)} />
        <TimeField label="Dinner time" value={currentSettings.dinnerTime} onChangeText={(value) => updateTime('dinnerTime', value)} />
        <TimeField
          label="Workout reminder time"
          value={currentSettings.workoutReminderTime}
          onChangeText={(value) => updateTime('workoutReminderTime', value)}
        />
        <TimeField label="Sleep reminder time" value={currentSettings.sleepReminderTime} onChangeText={(value) => updateTime('sleepReminderTime', value)} />
      </View>

      <View style={[styles.formCard, Shadow.card]}>
        <SectionHeader title="Reminder types" />
        <ToggleRow label="Hydration reminders" value={currentSettings.hydrationEnabled} onPress={() => toggle('hydrationEnabled')} />
        <ToggleRow label="Streak warning reminders" value={currentSettings.streakWarningsEnabled} onPress={() => toggle('streakWarningsEnabled')} />
        <ToggleRow label="Step goal reminders" value={currentSettings.stepGoalEnabled} onPress={() => toggle('stepGoalEnabled')} />
      </View>

      {message ? <Text style={styles.message}>{message}</Text> : null}
      <PrimaryButton disabled={saving} label={saving ? 'Scheduling...' : 'Save And Schedule Local Reminders'} onPress={saveAndSchedule} />
    </AppShell>
  );
}

function TimeField({ label, value, onChangeText }: { label: string; value: string; onChangeText: (value: string) => void }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        onChangeText={onChangeText}
        placeholder="HH:MM"
        placeholderTextColor="#9aa69f"
        style={styles.input}
        value={value}
      />
    </View>
  );
}

function ToggleRow({ label, value, onPress }: { label: string; value: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <View style={[styles.toggleTrack, value && styles.toggleTrackOn]}>
        <View style={[styles.toggleThumb, value && styles.toggleThumbOn]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#ecfdf4',
    padding: Spacing.four,
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  backButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  backText: {
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '900',
  },
  eyebrow: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  title: {
    color: Colors.light.text,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.light.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  formCard: {
    gap: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    marginTop: Spacing.four,
  },
  field: {
    gap: Spacing.two,
  },
  label: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '900',
  },
  input: {
    minHeight: 54,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#e8f0eb',
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: Spacing.three,
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '700',
  },
  toggleRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  toggleLabel: {
    flex: 1,
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '900',
  },
  toggleTrack: {
    width: 52,
    height: 30,
    borderRadius: 999,
    backgroundColor: '#dce9e0',
    padding: 3,
  },
  toggleTrackOn: {
    backgroundColor: Colors.light.primary,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#ffffff',
  },
  toggleThumbOn: {
    alignSelf: 'flex-end',
  },
  message: {
    color: Colors.light.primary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    marginVertical: Spacing.three,
  },
});
