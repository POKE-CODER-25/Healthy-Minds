import { Redirect, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, AppState, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { PATH_LABELS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { getNotificationSettings, refreshLocalNotificationSchedule } from '@/services/notificationService';
import { getActiveStepProvider, StepProviderState } from '@/services/stepProviders';
import { getDailyTrackingRecord, saveDailyTrackingRecord } from '@/services/trackingService';
import { DailyTrackingRecord } from '@/types/fitness';
import { getLocalDateKey } from '@/utils/dateKeys';
import { calculateTrackingMetrics } from '@/utils/trackingMetrics';

type WeeklyStepDay = {
  dateKey: string;
  label: string;
  steps: number;
};

export default function TrackingScreen() {
  const { user, profile, fitnessPlan, loading } = useAuthSession();
  const [record, setRecord] = useState<DailyTrackingRecord | null>(null);
  const [weeklyRecords, setWeeklyRecords] = useState<DailyTrackingRecord[]>([]);
  const [baselineSteps, setBaselineSteps] = useState(0);
  const [liveSteps, setLiveSteps] = useState(0);
  const [manualSteps, setManualSteps] = useState('');
  const [sensorState, setSensorState] = useState<StepProviderState>(Platform.OS === 'web' ? 'web-fallback' : 'checking');
  const [saving, setSaving] = useState(false);
  const manualTestEnabled = __DEV__;
  const selectedPath = profile?.selectedPath;
  const timezone = profile?.bodyReport?.timezone;
  const dateKey = getLocalDateKey(0, timezone);
  const theme = selectedPath ? PATH_THEMES[selectedPath] : PATH_THEMES.health;
  const sensorSteps = baselineSteps + liveSteps;
  const steps = getDisplaySteps({
    manualSteps,
    manualTestEnabled,
    platform: Platform.OS,
    recordSteps: record?.steps ?? 0,
    sensorState,
    sensorSteps,
  });

  const currentRecord = useMemo(() => {
    if (!user || !selectedPath || !fitnessPlan) {
      return null;
    }

    return calculateTrackingMetrics({
      uid: user.uid,
      dateKey,
      selectedPath,
      steps,
      fitnessPlan,
      source: manualTestEnabled && manualSteps.trim()
        ? Platform.OS === 'web' ? 'manual-web' : 'manual-device'
        : sensorState === 'available' ? 'pedometer' : 'unavailable',
    });
  }, [dateKey, fitnessPlan, manualSteps, manualTestEnabled, selectedPath, sensorState, steps, user]);

  useEffect(() => {
    let active = true;

    async function loadRecord() {
      if (!user) {
        return;
      }

      const weekKeys = Array.from({ length: 7 }, (_, index) => getLocalDateKey(index - 6, timezone));
      const stepProvider = getActiveStepProvider();
      const [savedRecord, savedWeeklyRecords] = await Promise.all([
        getDailyTrackingRecord(user.uid, dateKey),
        stepProvider.getWeeklySteps({ uid: user.uid, dateKey, dateKeys: weekKeys }),
      ]);

      if (active) {
        setRecord(savedRecord);
        setWeeklyRecords(savedWeeklyRecords);
        if (manualTestEnabled && savedRecord) {
          setManualSteps(String(savedRecord.steps));
        }
      }
    }

    loadRecord();

    return () => {
      active = false;
    };
  }, [dateKey, manualTestEnabled, timezone, user]);

  useEffect(() => {
    if (!user || !selectedPath || !fitnessPlan) {
      return undefined;
    }
    const activeUser = user;
    const activeSelectedPath = selectedPath;
    const activeFitnessPlan = fitnessPlan;

    let active = true;
    let subscription: { remove: () => void } | undefined;
    const stepProvider = getActiveStepProvider();

    if (stepProvider.id !== 'expo-pedometer') {
      stepProvider.isAvailable().then((availability) => {
        if (active) {
          setSensorState(availability.state);
        }
      }).catch(() => {
        if (active) {
          setSensorState('web-fallback');
        }
      });

      return () => {
        active = false;
      };
    }

    function stopLiveWatch() {
      subscription?.remove();
      subscription = undefined;
      setLiveSteps(0);
    }

    async function saveSensorSteps(nextSteps: number) {
      const nextRecord = calculateTrackingMetrics({
        uid: activeUser.uid,
        dateKey,
        selectedPath: activeSelectedPath,
        steps: nextSteps,
        fitnessPlan: activeFitnessPlan,
        source: 'pedometer',
      });
      const savedRecord = await saveDailyTrackingRecord(nextRecord);

      if (active) {
        setRecord(savedRecord);
        setWeeklyRecords((current) => upsertRecord(current, savedRecord));
      }
    }

    async function startLiveWatch() {
      try {
        stopLiveWatch();
        setSensorState('checking');
        const availability = await stepProvider.isAvailable();

        if (!active) {
          return;
        }

        setSensorState(availability.state);

        if (!availability.available) {
          return;
        }

        const baseline = await stepProvider.getTodaySteps({
          dateKey,
          fallbackSteps: record?.steps ?? 0,
          timezone,
        });

        if (!active) {
          return;
        }

        setBaselineSteps(baseline);
        setLiveSteps(0);
        await saveSensorSteps(baseline);
        subscription = stepProvider.watchLiveSteps(setLiveSteps) ?? undefined;
      } catch {
        if (active) {
          setSensorState('unavailable');
        }
      }
    }

    startLiveWatch();
    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        startLiveWatch();
      } else {
        stopLiveWatch();
      }
    });

    return () => {
      active = false;
      stopLiveWatch();
      appStateSubscription.remove();
    };
  }, [dateKey, fitnessPlan, record?.steps, selectedPath, timezone, user]);

  useEffect(() => {
  if (!currentRecord || currentRecord.source !== 'pedometer') {
      return;
    }

    const timeout = setTimeout(() => {
      saveDailyTrackingRecord(currentRecord).then((savedRecord) => {
        setRecord(savedRecord);
        setWeeklyRecords((current) => upsertRecord(current, savedRecord));
      }).catch(() => undefined);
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

  if (!profile?.bodyReport || !fitnessPlan) {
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
      setWeeklyRecords((current) => upsertRecord(current, savedRecord));
      if (profile?.bodyReport && selectedPath) {
        const notificationSettings = await getNotificationSettings(savedRecord.uid);
        await refreshLocalNotificationSchedule({
          uid: savedRecord.uid,
          selectedPath,
          bodyReport: profile.bodyReport,
          fitnessPlan,
          settings: notificationSettings,
        });
      }
    } finally {
      setSaving(false);
    }
  }

  const goal = fitnessPlan?.stepGoal ?? currentRecord?.dailyStepGoal ?? 0;
  const progress = goal > 0 ? Math.min(100, Math.round((steps / goal) * 100)) : 0;
  const statusMessage = getSensorStatusMessage(sensorState);
  const weeklyDays = buildWeeklyDays({ dateKey, timezone, records: weeklyRecords });
  const weeklyTotal = weeklyDays.reduce((sum, day) => sum + day.steps, 0);
  const bestDay = weeklyDays.reduce((best, day) => day.steps > best.steps ? day : best, weeklyDays[0]);
  const averageSteps = Math.round(weeklyTotal / Math.max(weeklyDays.length, 1));
  const weeklyGoal = goal * 7;
  const weeklyProgress = weeklyGoal > 0 ? Math.min(100, Math.round((weeklyTotal / weeklyGoal) * 100)) : 0;

  return (
    <AppShell>
      <View style={[styles.hero, { borderColor: theme.medium, backgroundColor: theme.soft }]}>
        <Pressable onPress={() => router.push('/dashboard')} style={styles.backButton}>
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>{PATH_LABELS[selectedPath]} tracking</Text>
        <Text style={[styles.title, { color: theme.text }]}>Step tracking</Text>
        <Text style={styles.subtitle}>
          Track live steps with the device pedometer when supported.
        </Text>
        <View style={styles.heroPills}>
          <StatPill label="today" value={`${steps}`} accent={theme.accent} />
          <StatPill label="goal" value={`${goal}+`} accent={theme.accent} />
          <StatPill label="BMR" value={`${fitnessPlan?.bmr ?? '...'}`} accent={theme.accent} />
          <StatPill label="progress" value={`${progress}%`} accent={theme.accent} />
        </View>
      </View>

      <InfoCard
        title="Pedometer source"
        subtitle="Steps come from expo-sensors Pedometer on supported mobile devices. Real step tracking requires mobile device support. Manual input is available only in development/testing mode."
        accent={theme.accent}
      />
      <InfoCard
        title="General fitness estimate disclaimer"
        subtitle="These are general fitness estimates, not medical advice."
        accent={theme.accent}
      />

      <View style={styles.stepRingCard}>
        <View style={[styles.stepRing, { borderColor: `${theme.accent}33` }]}>
          <View style={[styles.stepRingInner, { borderColor: theme.accent }]}>
            <Text style={[styles.stepValue, { color: theme.accent }]}>{steps}</Text>
            <Text style={styles.stepLabel}>steps</Text>
          </View>
        </View>
        <View style={styles.stepCopy}>
          <Text style={styles.stepTitle}>{progress}% of today&apos;s goal</Text>
          <Text style={styles.stepText}>{goal} step goal for {PATH_LABELS[selectedPath]}.</Text>
          <View style={styles.progressRail}>
            <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: theme.accent }]} />
          </View>
          <Text style={styles.statusText}>{statusMessage}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Today" hint={dateKey} />
        <View style={styles.metricGrid}>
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
            helper="Estimate from steps, not a medical metric"
          />
          <MetricTile
            accent={theme.accent}
            label="Active minutes"
            value={`${currentRecord?.activeMinutesEstimate ?? 0}`}
            helper="Estimate from steps; workout sensors are coming soon"
          />
        </View>
      </View>

      <View style={styles.progressPanel}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressValue, { color: theme.accent }]}>{weeklyProgress}%</Text>
          <Text style={styles.progressLabel}>of weekly goal</Text>
        </View>
        <View style={styles.progressRail}>
          <View style={[styles.progressFill, { width: `${weeklyProgress}%`, backgroundColor: theme.accent }]} />
        </View>
        <Text style={styles.statusText}>Weekly total {weeklyTotal} / {weeklyGoal} steps.</Text>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Weekly tracking" hint="Last 7 days" />
        <View style={[styles.weeklyCard, Shadow.card]}>
          <View style={styles.weeklyStats}>
            <MetricTile accent={theme.accent} label="Weekly total" value={`${weeklyTotal}`} helper="Last 7 local days" />
            <MetricTile accent={theme.accent} label="Average" value={`${averageSteps}`} helper="Average daily steps" />
            <MetricTile accent={theme.accent} label="Best day" value={bestDay?.label ?? '-'} helper={`${bestDay?.steps ?? 0} steps`} />
            <MetricTile accent={theme.accent} label="Goal" value={`${goal}`} helper="Path-specific daily goal" />
          </View>
          <WeeklyBars accent={theme.accent} days={weeklyDays} goal={goal} />
        </View>
      </View>

      {Platform.OS === 'web' || manualTestEnabled ? (
        <View style={styles.section}>
          <SectionHeader title={manualTestEnabled ? 'Development manual input' : 'Web fallback'} hint={manualTestEnabled ? 'Testing only' : 'Mobile APK required'} />
          <View style={[styles.manualCard, Shadow.card]}>
            <Text style={styles.manualTitle}>Real step tracking requires mobile device support.</Text>
            <Text style={styles.manualText}>
              {manualTestEnabled
                ? 'Development/testing mode can save manual steps. Production builds rely on supported mobile pedometer data.'
                : 'Web cannot read the phone pedometer here.'}
            </Text>
            {manualTestEnabled ? (
              <>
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
                  label={saving ? 'Saving Tracking...' : 'Save Manual Test Steps'}
                  onPress={saveManualTracking}
                  accent={theme.accent}
                />
              </>
            ) : null}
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

function WeeklyBars({ days, goal, accent }: { days: WeeklyStepDay[]; goal: number; accent: string }) {
  const maxValue = Math.max(goal, ...days.map((day) => day.steps), 1);

  return (
    <View style={styles.weeklyBars}>
      {days.map((day) => {
        const height = Math.max(8, Math.round((day.steps / maxValue) * 120));
        const metGoal = goal > 0 && day.steps >= goal;

        return (
          <View key={day.dateKey} style={styles.weeklyBarColumn}>
            <View style={styles.weeklyBarTrack}>
              <View style={[styles.weeklyBarFill, { height, backgroundColor: metGoal ? accent : `${accent}88` }]} />
            </View>
            <Text style={styles.weeklyBarValue}>{formatSteps(day.steps)}</Text>
            <Text style={styles.weeklyBarLabel}>{day.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

function getDisplaySteps({
  manualSteps,
  manualTestEnabled,
  platform,
  recordSteps,
  sensorState,
  sensorSteps,
}: {
  manualSteps: string;
  manualTestEnabled: boolean;
  platform: typeof Platform.OS;
  recordSteps: number;
  sensorState: StepProviderState;
  sensorSteps: number;
}) {
  if (manualTestEnabled && manualSteps.trim()) {
    return parseStepInput(manualSteps);
  }

  if (platform === 'web') {
    return recordSteps;
  }

  if (sensorState === 'available') {
    return sensorSteps;
  }

  return recordSteps;
}

function buildWeeklyDays({
  dateKey,
  records,
  timezone,
}: {
  dateKey: string;
  records: DailyTrackingRecord[];
  timezone?: string;
}) {
  return Array.from({ length: 7 }, (_, index) => {
    const nextDateKey = getLocalDateKey(index - 6, timezone);
    const record = records.find((item) => item.dateKey === nextDateKey);

    return {
      dateKey: nextDateKey,
      label: nextDateKey === dateKey ? 'Today' : formatDayLabel(nextDateKey),
      steps: record?.steps ?? 0,
    };
  });
}

function upsertRecord(records: DailyTrackingRecord[], record: DailyTrackingRecord) {
  const filtered = records.filter((item) => item.dateKey !== record.dateKey);
  return [...filtered, record].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

function formatDayLabel(dateKey: string) {
  const date = new Date(`${dateKey}T00:00:00`);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function formatSteps(steps: number) {
  return steps >= 1000 ? `${Math.round(steps / 100) / 10}k` : String(steps);
}

function getSensorStatusMessage(sensorState: StepProviderState) {
  if (sensorState === 'available') {
    return 'Pedometer is live. Carry your phone to update today\'s steps.';
  }

  if (sensorState === 'manual-test') {
    return 'Manual test step entry is available for development/testing mode.';
  }

  if (sensorState === 'web-fallback') {
    return 'Real step tracking requires mobile device support.';
  }

  if (sensorState === 'permission-denied') {
    return 'Pedometer permission was denied. Enable motion access on the device to track steps.';
  }

  if (sensorState === 'unavailable') {
    return 'Pedometer is unavailable on this device. Use a mobile device with step tracking support.';
  }

  if (sensorState === 'future-placeholder') {
    return 'Health Connect / Google Fit sync is future-ready but not active yet.';
  }

  return 'Checking pedometer availability.';
}

function parseStepInput(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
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
  stepRingCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.four,
    gap: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepRing: {
    width: 132,
    height: 132,
    borderRadius: 999,
    borderWidth: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRingInner: {
    width: 96,
    height: 96,
    borderRadius: 999,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    fontSize: 22,
    fontWeight: '900',
  },
  stepLabel: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  stepCopy: {
    flex: 1,
    gap: Spacing.two,
  },
  stepTitle: {
    color: Colors.light.text,
    fontSize: 19,
    fontWeight: '900',
  },
  stepText: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  weeklyCard: {
    gap: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
  },
  weeklyStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  weeklyBars: {
    minHeight: 172,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  weeklyBarColumn: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.two,
  },
  weeklyBarTrack: {
    height: 124,
    width: '100%',
    maxWidth: 34,
    borderRadius: 999,
    backgroundColor: '#edf4f0',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  weeklyBarFill: {
    width: '100%',
    borderRadius: 999,
  },
  weeklyBarValue: {
    color: Colors.light.text,
    fontSize: 10,
    fontWeight: '900',
  },
  weeklyBarLabel: {
    color: Colors.light.muted,
    fontSize: 10,
    fontWeight: '800',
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
