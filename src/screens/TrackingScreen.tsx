import { Pedometer } from 'expo-sensors';
import { Redirect, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { PATH_LABELS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { getNotificationSettings, refreshLocalNotificationSchedule } from '@/services/notificationService';
import { getDailyTrackingRecord, saveDailyTrackingRecord } from '@/services/trackingService';
import { DailyTrackingRecord } from '@/types/fitness';
import { calculateTrackingMetrics, STEP_GOALS } from '@/utils/trackingMetrics';

type PedometerState = 'checking' | 'available' | 'unavailable' | 'permission-denied' | 'web-fallback';

export default function TrackingScreen() {
  const { user, profile, loading } = useAuthSession();
  const [record, setRecord] = useState<DailyTrackingRecord | null>(null);
  const [baselineSteps, setBaselineSteps] = useState(0);
  const [liveSteps, setLiveSteps] = useState(0);
  const [manualSteps, setManualSteps] = useState('');
  const [sensorState, setSensorState] = useState<PedometerState>(Platform.OS === 'web' ? 'web-fallback' : 'checking');
  const [saving, setSaving] = useState(false);
  const dateKey = getDateKey();
  const selectedPath = profile?.selectedPath;
  const theme = selectedPath ? PATH_THEMES[selectedPath] : PATH_THEMES.health;
  const steps = Platform.OS === 'web' ? parseStepInput(manualSteps || String(record?.steps ?? 0)) : baselineSteps + liveSteps;

  const currentRecord = useMemo(() => {
    if (!user || !selectedPath) {
      return null;
    }

    return calculateTrackingMetrics({
      uid: user.uid,
      dateKey,
      selectedPath,
      steps,
      bodyReport: profile?.bodyReport,
      source: Platform.OS === 'web' ? 'manual-web' : sensorState === 'available' ? 'pedometer' : 'unavailable',
    });
  }, [dateKey, profile?.bodyReport, selectedPath, sensorState, steps, user]);

  useEffect(() => {
    let active = true;

    async function loadRecord() {
      if (!user) {
        return;
      }

      const savedRecord = await getDailyTrackingRecord(user.uid, dateKey);

      if (active) {
        setRecord(savedRecord);
        if (Platform.OS === 'web' && savedRecord) {
          setManualSteps(String(savedRecord.steps));
        }
      }
    }

    loadRecord();

    return () => {
      active = false;
    };
  }, [dateKey, user]);

  useEffect(() => {
    if (!user || !selectedPath) {
      return undefined;
    }

    if (Platform.OS === 'web') {
      return undefined;
    }

    let active = true;
    let subscription: { remove: () => void } | undefined;

    async function subscribeToPedometer() {
      try {
        const available = await Pedometer.isAvailableAsync();

        if (!active) {
          return;
        }

        if (!available) {
          setSensorState('unavailable');
          return;
        }

        const permission = await Pedometer.requestPermissionsAsync();

        if (!active) {
          return;
        }

        if (!permission.granted) {
          setSensorState('permission-denied');
          return;
        }

        const start = startOfToday();
        const end = new Date();
        const todayResult = await Pedometer.getStepCountAsync(start, end).catch(() => null);

        if (!active) {
          return;
        }

        setBaselineSteps(todayResult?.steps ?? record?.steps ?? 0);
        setSensorState('available');
        subscription = Pedometer.watchStepCount((result) => {
          setLiveSteps(result.steps);
        });
      } catch {
        if (active) {
          setSensorState('unavailable');
        }
      }
    }

    subscribeToPedometer();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, [record?.steps, selectedPath, user]);

  useEffect(() => {
    if (!currentRecord || Platform.OS === 'web') {
      return;
    }

    const timeout = setTimeout(() => {
      saveDailyTrackingRecord(currentRecord).then(setRecord).catch(() => undefined);
    }, 900);

    return () => clearTimeout(timeout);
  }, [currentRecord]);

  if (loading) {
    return (
      <AppShell scroll={false} style={styles.loading}>
        <ActivityIndicator color={Colors.light.primary} />
      </AppShell>
    );
  }

  if (!user) {
    return <Redirect href="/welcome" />;
  }

  if (!selectedPath) {
    return <Redirect href="/path-selection" />;
  }

  if (!profile?.bodyReport) {
    return <Redirect href="/body-report" />;
  }

  async function saveManualTracking() {
    if (!currentRecord) {
      return;
    }

    setSaving(true);

    try {
      const savedRecord = await saveDailyTrackingRecord(currentRecord);
      setRecord(savedRecord);
      if (profile?.bodyReport && selectedPath) {
        const notificationSettings = await getNotificationSettings(savedRecord.uid);
        await refreshLocalNotificationSchedule({
          uid: savedRecord.uid,
          selectedPath,
          bodyReport: profile.bodyReport,
          settings: notificationSettings,
        });
      }
    } finally {
      setSaving(false);
    }
  }

  const goal = STEP_GOALS[selectedPath];
  const progress = Math.min(100, Math.round((steps / goal) * 100));
  const statusMessage = getSensorStatusMessage(sensorState);

  return (
    <AppShell>
      <View style={[styles.hero, { borderColor: theme.medium, backgroundColor: theme.soft }]}>
        <Pressable onPress={() => router.push('/dashboard')} style={styles.backButton}>
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>{PATH_LABELS[selectedPath]} tracking</Text>
        <Text style={[styles.title, { color: theme.text }]}>Step tracking</Text>
        <Text style={styles.subtitle}>
          Track steps from your phone, estimate calories burned, and build a simple heart-points style score.
        </Text>
        <View style={styles.heroPills}>
          <StatPill label="today" value={`${steps}`} accent={theme.accent} />
          <StatPill label="goal" value={`${goal}+`} accent={theme.accent} />
          <StatPill label="progress" value={`${progress}%`} accent={theme.accent} />
        </View>
      </View>

      <InfoCard
        title="Tracking estimate disclaimer"
        subtitle="Calories burned, active minutes, and heart points are simple fitness estimates and are not medically accurate."
        accent={theme.accent}
      />

      <View style={styles.section}>
        <SectionHeader title="Today" hint={dateKey} />
        <View style={styles.metricGrid}>
          <MetricTile accent={theme.accent} label="Steps" value={`${steps}`} helper={`${goal}+ daily step goal`} />
          <MetricTile
            accent={theme.accent}
            label="Calories burned"
            value={`${currentRecord?.caloriesBurnedEstimate ?? 0}`}
            helper="Estimate from steps and body weight"
          />
          <MetricTile
            accent={theme.accent}
            label="Heart points"
            value={`${currentRecord?.heartPoints ?? 0}`}
            helper="Simple score from steps and active minutes"
          />
          <MetricTile
            accent={theme.accent}
            label="Active minutes"
            value={`${currentRecord?.activeMinutesEstimate ?? 0}`}
            helper="Placeholder estimate until workout sensors are added"
          />
        </View>
      </View>

      <View style={styles.progressPanel}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressValue, { color: theme.accent }]}>{progress}%</Text>
          <Text style={styles.progressLabel}>of daily goal</Text>
        </View>
        <View style={styles.progressRail}>
          <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: theme.accent }]} />
        </View>
        <Text style={styles.statusText}>{statusMessage}</Text>
      </View>

      {Platform.OS === 'web' ? (
        <View style={styles.section}>
          <SectionHeader title="Web fallback" hint="Manual test mode" />
          <View style={[styles.manualCard, Shadow.card]}>
            <Text style={styles.manualTitle}>Real step tracking works on mobile build/device.</Text>
            <Text style={styles.manualText}>
              Web cannot read the phone pedometer here, so enter a test step count and save today&apos;s tracking record.
            </Text>
            <TextInput
              keyboardType="numeric"
              onChangeText={setManualSteps}
              placeholder="Enter test steps"
              placeholderTextColor="#9aa69f"
              style={styles.input}
              value={manualSteps}
            />
            <PrimaryButton
              disabled={saving}
              label={saving ? 'Saving Tracking...' : 'Save Manual Steps'}
              onPress={saveManualTracking}
              accent={theme.accent}
            />
          </View>
        </View>
      ) : null}
    </AppShell>
  );
}

function MetricTile({
  label,
  value,
  helper,
  accent,
}: {
  label: string;
  value: string;
  helper: string;
  accent: string;
}) {
  return (
    <View style={styles.metricTile}>
      <Text style={[styles.metricValue, { color: accent }]}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricHelper}>{helper}</Text>
    </View>
  );
}

function getSensorStatusMessage(sensorState: PedometerState) {
  if (sensorState === 'available') {
    return 'Pedometer is live. Carry your phone to update today&apos;s steps.';
  }

  if (sensorState === 'web-fallback') {
    return 'Real step tracking works on mobile build/device.';
  }

  if (sensorState === 'permission-denied') {
    return 'Pedometer permission was denied. Enable motion access on the device to track steps.';
  }

  if (sensorState === 'unavailable') {
    return 'Pedometer is unavailable on this device. Use a mobile device with step tracking support.';
  }

  return 'Checking pedometer availability.';
}

function parseStepInput(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function getDateKey() {
  return new Date().toISOString().slice(0, 10);
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    borderRadius: Radius.xl,
    borderWidth: 1,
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
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 33,
    lineHeight: 39,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.light.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  section: {
    gap: Spacing.three,
    marginTop: Spacing.four,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  metricTile: {
    width: '48%',
    minHeight: 130,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    justifyContent: 'space-between',
  },
  metricValue: {
    fontSize: 26,
    fontWeight: '900',
  },
  metricLabel: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '900',
  },
  metricHelper: {
    color: Colors.light.muted,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
  },
  progressPanel: {
    gap: Spacing.two,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.94)',
    padding: Spacing.three,
    marginTop: Spacing.four,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  progressValue: {
    fontSize: 26,
    fontWeight: '900',
  },
  progressLabel: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  progressRail: {
    height: 12,
    borderRadius: 999,
    backgroundColor: '#e8f0eb',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  statusText: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  manualCard: {
    gap: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
  },
  manualTitle: {
    color: Colors.light.text,
    fontSize: 17,
    fontWeight: '900',
  },
  manualText: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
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
});
